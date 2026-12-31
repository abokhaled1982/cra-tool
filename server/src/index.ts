import express, { type ErrorRequestHandler } from "express";
import { createHash } from "node:crypto";
import { db, migrate } from "./db";
import { embedError } from "./embed";
import { decideSignal } from "./engine";
import { UserError } from "./errors";
import { importLibrary, itemsOf, latestRelease, release } from "./library";
import * as run from "./pipeline";
import { product, QUESTIONS, requirements, saveProfile, suggestLevel } from "./product";
import { ask } from "./rag";
import * as tools from "./tools";
import { TOPIC } from "./topics";

const app = express();
app.use(express.json({ limit: "2mb" }));

async function scoped() {
  const s = await run.scope();
  if (!s) throw new UserError("Es ist noch kein Projekt verbunden.");
  return { s, at: [s.organization, s.project] };
}

/** Alles, was das Board zeigt, in einer Antwort. */
async function state() {
  const [overview, s, latest] = await Promise.all([tools.overview(), run.scope(), latestRelease()]);
  const library = latest && { latest: latest.id, label: latest.label, items: (await db.query("SELECT count(*)::int AS n FROM library_item WHERE release_id = $1", [latest.id])).rows[0].n as number };
  const base = { tools: overview, library: library ?? null, flow: run.flow, pollSeconds: run.pollSeconds };
  if (!s) return { ...base, project: null };
  const at = [s.organization, s.project], p = await product(s);
  const one = async (sql: string) => (await db.query(sql, at)).rows[0];
  const W = "s.organization = $1 AND s.project = $2";
  const [triage, engine, kb] = await Promise.all([
    one(`SELECT count(*)::int AS total, count(*) FILTER (WHERE outcome = 'stop')::int AS stop, count(*) FILTER (WHERE outcome = 'engine')::int AS engine, count(*) FILTER (WHERE outcome = 'express')::int AS express FROM triage t JOIN signal s ON s.id = t.signal_id WHERE ${W}`),
    one(`SELECT count(*) FILTER (WHERE a.status = 'open')::int AS open, count(*)::int AS total, coalesce(max(a.stage) FILTER (WHERE a.status = 'open'), 0) AS stage,
           min(s.received_at) FILTER (WHERE a.status = 'open' AND t.outcome = 'express') + interval '24 hours' AS deadline
         FROM assessment a JOIN signal s ON s.id = a.signal_id JOIN triage t ON t.signal_id = s.id WHERE ${W} AND a.status <> 'superseded'`),
    one(`SELECT (SELECT count(*)::int FROM node WHERE organization = $1 AND project = $2) AS nodes, (SELECT count(*)::int FROM edge WHERE organization = $1 AND project = $2) AS edges,
           (SELECT count(*)::int FROM chunk WHERE organization = $1 AND project = $2) AS chunks, (SELECT count(embedding)::int FROM chunk WHERE organization = $1 AND project = $2) AS embedded`),
  ]);
  return {
    ...base,
    project: {
      triage, engine, kb: { ...kb, error: embedError },
      product: p ? { release: p.release_id, facts: p.facts, level: p.level, applies: p.level ? (await requirements(p)).filter((r) => r.applicability === "applies").length : null } : null,
    },
  };
}

app.get("/api/state", async (_q, res) => void res.json(await state()));
app.post("/api/tools/connect", async (req, res) => {
  const { link, pat } = req.body ?? {};
  if (typeof link !== "string" || typeof pat !== "string" || !link.trim() || !pat.trim())
    throw new UserError("Link und PAT müssen ausgefüllt sein.");
  await run.inOrder(() => tools.connect(link, pat));
  const added = await run.readTools(true);
  res.json({ ...(await state()), added });
});
app.post("/api/tools/sync", async (_q, res) => {
  const added = await run.readTools(true);
  res.json({ ...(await state()), added });
});
app.delete("/api/tools", async (_q, res) => {
  await run.inOrder(() => tools.disconnect());
  res.json(await state());
});
app.get("/api/signals", async (req, res) => {
  const { kind } = req.query;
  res.json(await tools.signals(typeof kind === "string" ? kind : undefined));
});

app.get("/api/triage", async (_q, res) => {
  const { at } = await scoped();
  const { rows } = await db.query(
    `SELECT s.id::int, s.kind, s.title, s.detail, s.url, s.occurred_at AS "occurredAt", t.outcome, t.reason, t.matches
     FROM triage t JOIN signal s ON s.id = t.signal_id WHERE s.organization = $1 AND s.project = $2 ORDER BY s.occurred_at DESC, s.id DESC LIMIT 300`, at);
  res.json(rows.map((r) => ({ ...r, matches: r.matches.map((m: any) => ({ ...m, label: TOPIC[m.topic as keyof typeof TOPIC].label })) })));
});

const ASSESSMENT = `s.id::int, s.kind, s.external_id AS "externalId", s.title, s.url, s.occurred_at AS "occurredAt", t.outcome, t.reason, t.matches, a.stage, a.status, a.result,
  d.title AS "decisionTitle", d.rationale, d.decided_by AS "decidedBy", d.decided_at AS "decidedAt"
  FROM assessment a JOIN signal s ON s.id = a.signal_id JOIN triage t ON t.signal_id = s.id LEFT JOIN decision d ON d.id = a.decision_id
  WHERE s.organization = $1 AND s.project = $2`;

app.get("/api/assessments", async (_q, res) => {
  const { at } = await scoped();
  const { rows } = await db.query(
    `SELECT ${ASSESSMENT} AND a.status <> 'superseded' ORDER BY (a.status = 'open') DESC, a.stage DESC, s.occurred_at DESC LIMIT 200`, at);
  res.json(rows.map(({ result: { items, ...result }, ...r }) => ({
    ...r, result,
    counts: Object.fromEntries(["affected", "unaffected", "undecidable"].map((k) => [k, items.filter((i: any) => i.state === k).length])),
  })));
});
/** Die Bewertung jeder einzelnen Pflicht, mit Regel und Beleg. */
app.get("/api/assessment", async (req, res) => {
  const { s, at } = await scoped();
  const { rows } = await db.query(`SELECT ${ASSESSMENT} AND s.id = $3`, [...at, Number(req.query.id) || 0]);
  if (!rows[0]) throw new UserError("Diese Bewertung gibt es nicht.");
  const p = await product(s), names = new Map<string, { title: string; url: string }>();
  for (const id of new Set([p?.release_id, rows[0].kind === "library" ? Number(rows[0].externalId) : undefined]))
    if (id) for (const i of await itemsOf(id)) names.set(i.key, { title: i.source === "codebeamer" ? `${i.number} ${i.title}` : i.title, url: i.url });
  res.json(rows[0].result.items.map((i: any) => ({ ...i, title: names.get(i.key)?.title ?? i.key, url: names.get(i.key)?.url ?? "" })).sort((a: any, b: any) => a.rule - b.rule));
});
app.post("/api/decide", async (req, res) => {
  const { s } = await scoped();
  await run.inOrder(() => decideSignal(s, req.body ?? {}));
  await run.refresh();
  res.json(await state());
});

app.get("/api/product", async (_q, res) => {
  const { s, at } = await scoped();
  const p = await product(s);
  const { rows } = await db.query(`SELECT id, title, rationale, decided_by AS "decidedBy", decided_at AS "decidedAt" FROM decision WHERE organization = $1 AND project = $2 ORDER BY id DESC LIMIT 100`, at);
  res.json({ questions: QUESTIONS, facts: p?.facts ?? {}, level: p?.level ?? null, suggested: p ? suggestLevel(p.facts) : null, decisions: rows });
});
app.post("/api/product", async (req, res) => {
  const { s } = await scoped();
  await run.inOrder(() => saveProfile(s, req.body ?? {}));
  await run.refresh();
  res.json(await state());
});

app.get("/api/library", async (_q, res) => {
  const s = await run.scope(), p = s && (await product(s)), latest = await latestRelease();
  if (!latest) return void res.json({ release: null, latest: null, items: [] });
  const shown = p ? await release(p.release_id) : latest;
  const list = p ? await requirements(p) : (await itemsOf(latest.id)).map((item) => ({ item, applicability: null, because: "" }));
  const names = Object.fromEntries(shown.clauses.map((c) => [c.key, c.name]));
  res.json({
    release: { id: shown.id, label: shown.label, sha256: shown.sha256.slice(0, 12), createdAt: shown.created_at }, latest: latest.id,
    items: list.map(({ item: i, applicability, because }) => ({
      key: i.key, number: i.number, title: i.title, text: i.text, url: i.url, status: i.status, source: i.source, group: i.group, minLevel: i.minLevel, platform: i.platform,
      evidence: i.evidence, norms: i.norms, clauses: i.clauses.map((c) => names[c] ?? c), topics: i.topics.map((t) => TOPIC[t].label), applicability, because,
    })),
  });
});
app.post("/api/library/import", async (_q, res) => {
  const { created } = await run.inOrder(importLibrary);
  await run.refresh();
  res.json({ ...(await state()), created });
});

app.get("/api/graph", async (_q, res) => {
  const { at } = await scoped();
  const [n, e] = await Promise.all([
    db.query("SELECT id, area, type, title, state, tone FROM node WHERE organization = $1 AND project = $2 ORDER BY id", at),
    db.query("SELECT a, b, relation, hot FROM edge WHERE organization = $1 AND project = $2", at),
  ]);
  res.json({ nodes: n.rows, edges: e.rows });
});
app.get("/api/node", async (req, res) => {
  const { at } = await scoped();
  const { rows } = await db.query("SELECT id, area, type, title, text, source, url, authority, state, tone FROM node WHERE organization = $1 AND project = $2 AND id = $3", [...at, String(req.query.id ?? "")]);
  if (!rows[0]) throw new UserError("Dieses Element gibt es nicht mehr.");
  res.json(rows[0]);
});
app.post("/api/ask", async (req, res) => {
  const { s } = await scoped();
  res.json(await ask(s, String(req.body?.question ?? "")));
});
app.post("/api/documents", async (req, res) => {
  const { at } = await scoped();
  const title = String(req.body?.title ?? "").trim().slice(0, 200), text = String(req.body?.text ?? "").trim();
  if (!title || !text) throw new UserError("Titel und Text müssen ausgefüllt sein.");
  await db.query(
    `INSERT INTO document (organization, project, origin, title, url, text) VALUES ($1,$2,$3,$4,'',$5)
     ON CONFLICT (organization, project, origin) DO UPDATE SET text = $5, updated_at = now()`,
    [...at, `manual:${createHash("sha256").update(title).digest("hex")}`, title, text]);
  await run.refresh();
  res.json(await state());
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const known = err instanceof UserError;
  if (!known) console.error(err);
  res
    .status(known ? 400 : (err.status ?? 500))
    .json({ error: known ? err.message : "Interner Fehler. Details stehen im Server-Log." });
};
app.use(onError);

await migrate();
// Nur lokal erreichbar: Es gibt noch keine Anmeldung.
app.listen(Number(process.env.PORT) || 3001, "127.0.0.1", () => console.log("API bereit"));
void run.start();
