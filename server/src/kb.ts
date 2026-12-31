import { createHash } from "node:crypto";
import { db, transaction } from "./db";
import { release } from "./library";
import { product, QUESTIONS, requirements, type Scope } from "./product";
import { topicsOf, type FactKey, type Topic } from "./topics";
import { workItemText } from "./triage";

type Node = {
  id: string; area: "W" | "P" | "C" | "U" | "D"; type: string; title: string; text: string; source: string;
  url: string; authority: string; state: string; tone: "" | "red" | "amber" | "green" | "blue"; topics: Topic[];
};
type Edge = { a: string; b: string; relation: string; hot?: boolean };

const STAGE = ["", "lokal", "fachlich", "Annahme gebrochen"];
const KIND: Record<string, string> = { workitem: "Work Item", pullrequest: "Pull Request", build: "Build" };
const day = (d: Date) => d.toLocaleDateString("de-DE");

/** Baut den Graphen aus den gespeicherten Daten neu auf. Die Library wird referenziert, ihr Stand bleibt fest. */
export async function rebuildGraph(s: Scope) {
  const p = await product(s);
  if (!p) return;
  const at = [s.organization, s.project];
  const nodes = new Map<string, Node>(), edges: Edge[] = [];
  const add = (n: Partial<Node> & Pick<Node, "id" | "area" | "type" | "title" | "source">) =>
    nodes.set(n.id, { text: "", url: "", authority: "", state: "aktuell", tone: "", topics: [], ...n });
  const link = (a: string, b: string, relation: string, hot = false) => edges.push({ a, b, relation, hot });

  const r = await release(p.release_id);
  add({ id: "product", area: "P", type: "Produkt", title: s.project, source: "Azure DevOps", text: `Produkt ${s.project}. Sicherheitsstufe: ${p.level ? `SL-C ${p.level}` : "offen"}.` });
  add({ id: "release", area: "W", type: "Library-Stand", title: `Generic Library, Stand ${r.id}`, source: r.label, text: `Fester Stand ${r.id}, Prüfsumme ${r.sha256.slice(0, 12)}`, authority: "Konzernvorgabe" });
  link("product", "release", "hängt fest an");
  add({ id: "cra", area: "W", type: "Gesetz", title: "CRA (EU) 2024/2847", source: "Amtsblatt der EU, 20.11.2024", url: "https://eur-lex.europa.eu/eli/reg/2024/2847/oj", authority: "Gesetz", text: "Verordnung (EU) 2024/2847, Cyber Resilience Act" });
  for (const c of r.clauses) {
    add({ id: `cra:${c.key}`, area: "W", type: "Textstelle", title: c.name, text: c.summary, source: "Kurzfassung, kein amtlicher Wortlaut", authority: "Gesetz", url: "https://eur-lex.europa.eu/eli/reg/2024/2847/oj" });
    link(`cra:${c.key}`, "cra", "Teil von");
  }
  add({ id: "level", area: "P", type: "Auslegung", title: p.level ? `Sicherheitsstufe SL-C ${p.level}` : "Sicherheitsstufe offen", source: "Entscheidung im Team", tone: p.level ? "green" : "blue", state: p.level ? "festgelegt" : "Entscheidung offen", text: "Die Sicherheitsstufe bestimmt, welche Pflichten gelten." });
  link("level", "product", "gilt für");
  for (const q of QUESTIONS) {
    const v = p.facts[q.key];
    if (v === undefined) continue;
    add({ id: `fact:${q.key}`, area: "P", type: v ? "Fakt" : "Annahme", title: v ? q.yes : q.no, source: "Antwort im Produktprofil", text: v ? "Bestätigte Eigenschaft des Produkts." : "Annahme über das Produkt. Jede Änderung wird dagegen geprüft.", state: v ? "bestätigt" : "wird überwacht" });
    if (["remote_interfaces", "cloud_connected"].includes(q.key)) link("level", `fact:${q.key}`, "beruht auf");
    else link(`fact:${q.key}`, "product", "gilt für");
  }
  for (const { item: i, applicability: a, because } of await requirements(p)) {
    add({
      id: `req:${i.key}`, area: a === "applies" ? "P" : "W", type: a === "applies" ? "Pflicht" : a === "open" ? "Pflicht, offen" : "Gilt nicht",
      title: i.source === "codebeamer" ? `${i.number} ${i.title}` : i.title,
      text: [i.text, i.evidence && `Erwarteter Nachweis: ${i.evidence}`].filter(Boolean).join("\n\n"),
      source: i.source === "codebeamer" ? `Generic Library Stand ${r.id}, codebeamer ${i.number} (${i.status})` : `Generic Library Stand ${r.id}, SPDLC-Checkliste, ${i.group}`,
      url: i.url, authority: "Konzernvorgabe", state: because, topics: i.topics,
    });
    link("release", `req:${i.key}`, "enthält");
    i.clauses.forEach((c) => link(`req:${i.key}`, `cra:${c}`, "stammt aus"));
    i.norms.forEach((n) => {
      if (!nodes.has(`norm:${n}`)) add({ id: `norm:${n}`, area: "W", type: "Norm", title: n, source: "Verweis aus der Generic Library", authority: "Norm" });
      link(`req:${i.key}`, `norm:${n}`, "entspricht");
    });
    if (a !== "applies" || i.minLevel > 1) link(`req:${i.key}`, "level", a === "applies" ? "gilt wegen" : "gilt nicht wegen");
  }

  const { rows: items } = await db.query(
    `SELECT DISTINCT ON (kind, external_id) * FROM signal WHERE organization = $1 AND project = $2 AND kind <> 'library' ORDER BY kind, external_id, id DESC`, at);
  for (const x of items) {
    const text = x.kind === "workitem" ? workItemText(x.raw).map(([n, t]) => `${n}: ${t.trim()}`).join("\n\n") : `${x.title}\n\n${x.raw?.description ?? x.detail}`;
    add({
      id: `${x.kind}:${x.external_id}`, area: "U", type: KIND[x.kind], title: x.kind === "workitem" ? `#${x.external_id} ${x.title}` : x.title,
      text, source: `Azure DevOps, ${x.detail}`, url: x.url, topics: topicsOf(text), state: x.detail.split(" · ")[1] ?? "aktuell",
    });
    link(`${x.kind}:${x.external_id}`, "product", "gehört zu");
  }
  const { rows: changes } = await db.query(
    `SELECT s.id, s.kind, s.external_id, s.title, s.url, s.occurred_at, t.reason, t.matches, t.outcome, a.stage, a.status, a.result
     FROM signal s JOIN triage t ON t.signal_id = s.id JOIN assessment a ON a.signal_id = s.id
     WHERE s.organization = $1 AND s.project = $2 AND a.status <> 'superseded'`, at);
  for (const c of changes) {
    const id = `change:${c.id}`, open = c.status === "open", hot = open && c.stage === 3;
    add({
      id, area: "C", type: "Bewertete Änderung", title: c.title, url: c.url, source: `Triage und Bewertungs-Engine, ${day(c.occurred_at)}`,
      text: `${c.title}. ${c.reason} ${c.result.summary} Stufe ${c.stage}: ${STAGE[c.stage]}.`,
      state: open ? "Entscheidung offen" : c.status === "decided" ? "entschieden" : "erledigt", tone: hot ? "red" : open ? "amber" : "green",
      topics: [...new Set((c.matches as { topic: Topic }[]).map((m) => m.topic))],
    });
    if (c.kind !== "library") link(id, `${c.kind}:${c.external_id}`, "ausgelöst durch");
    else link(id, "release", "folgt auf");
    for (const b of c.result.broken as { fact: FactKey }[])
      if (p.facts[b.fact] === false) link(id, `fact:${b.fact}`, open ? "widerlegt" : "geprüft gegen", hot);
      else if (nodes.has(`fact:${b.fact}`)) link(id, `fact:${b.fact}`, "führte zu");
    for (const i of c.result.items as { key: string; state: string; rule: number }[])
      if (i.state === "affected" && nodes.has(`req:${i.key}`)) link(id, `req:${i.key}`, "betrifft", hot && i.rule === 1);
  }
  const { rows: decisions } = await db.query("SELECT * FROM decision WHERE organization = $1 AND project = $2 ORDER BY id", at);
  let lastLevel = "";
  for (const d of decisions) {
    const id = `decision:${d.id}`;
    add({ id, area: "C", type: "Entscheidung", title: `DEC-${String(d.id).padStart(4, "0")}: ${d.title}`, text: `${d.title}. Begründung: ${d.rationale}`, source: `${d.decided_by}, ${day(d.decided_at)}`, tone: "green", state: "gültig" });
    if (d.signal_id && nodes.has(`change:${d.signal_id}`)) link(id, `change:${d.signal_id}`, "entscheidet über");
    if (["profile", "accept"].includes(d.action)) lastLevel = id;
    if (d.action === "adopt") link(id, "release", "legt fest");
  }
  if (lastLevel) link(lastLevel, "level", "legt fest");
  const { rows: docs } = await db.query("SELECT * FROM document WHERE organization = $1 AND project = $2", at);
  for (const d of docs) {
    add({ id: `doc:${d.id}`, area: "D", type: "Dokument", title: d.title, text: d.text, url: d.url, source: d.origin.startsWith("repo:") ? "Azure Repos" : "Selbst hinzugefügt", topics: topicsOf(d.text), state: `Stand ${day(d.updated_at)}` });
    link(`doc:${d.id}`, "product", "gehört zu");
    // Nennt ein Dokument eine Bausteinnummer, entsteht daraus eine Beziehung.
    for (const n of nodes.values()) {
      const number = /^req:CB/.test(n.id) ? n.title.split(" ")[0] : "";
      if (number && new RegExp(`(?<![\\d.])${number.replaceAll(".", "\\.")}(?![\\d]|\\.\\d)`).test(d.text)) link(`doc:${d.id}`, n.id, "nennt");
    }
  }
  await transaction(async (c) => {
    await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", [at.join("/")]);
    await c.query("DELETE FROM edge WHERE organization = $1 AND project = $2", at);
    await c.query("DELETE FROM node WHERE organization = $1 AND project = $2", at);
    await c.query(
      `INSERT INTO node SELECT $1, $2, x.id, x.area, x.type, x.title, x.text, x.source, x.url, x.authority, x.state, x.tone, ARRAY(SELECT jsonb_array_elements_text(x.topics))
       FROM jsonb_to_recordset($3::jsonb) AS x(id text, area text, type text, title text, text text, source text, url text, authority text, state text, tone text, topics jsonb)`,
      [...at, JSON.stringify([...nodes.values()])]);
    await c.query(
      `INSERT INTO edge SELECT $1, $2, x.a, x.b, x.relation, coalesce(x.hot, false) FROM jsonb_to_recordset($3::jsonb) AS x(a text, b text, relation text, hot boolean) ON CONFLICT DO NOTHING`,
      [...at, JSON.stringify(edges.filter((e) => nodes.has(e.a) && nodes.has(e.b)))]);
    await syncChunks(c, at, [...nodes.values()]);
  });
}

function split(n: Node): string[] {
  const parts: string[] = [];
  let part = "";
  for (const line of n.text.split(/\n+/).flatMap((l) => l.match(/[\s\S]{1,700}(?=\s|$)|[\s\S]{1,700}/g) ?? [])) {
    if (part && part.length + line.length > 700) {
      parts.push(part);
      part = "";
    }
    part += `${part ? "\n" : ""}${line.trim()}`;
  }
  return [...parts, part].map((t) => `${n.title}\n${t}`.trim());
}

/** Nur geänderte Textstücke verlieren ihren Vektor und werden neu berechnet. */
async function syncChunks(c: { query: (q: string, v: any[]) => Promise<any> }, at: string[], nodes: Node[]) {
  const chunks = nodes.flatMap((n) => split(n).map((text, ord) => ({ node_id: n.id, ord, text, hash: createHash("sha256").update(text).digest("hex") })));
  await c.query(
    `DELETE FROM chunk WHERE organization = $1 AND project = $2 AND (node_id, ord) NOT IN (SELECT x.node_id, x.ord FROM jsonb_to_recordset($3::jsonb) AS x(node_id text, ord int))`,
    [...at, JSON.stringify(chunks.map(({ node_id, ord }) => ({ node_id, ord })))]);
  await c.query(
    `INSERT INTO chunk (organization, project, node_id, ord, hash, text)
     SELECT $1, $2, x.node_id, x.ord, x.hash, x.text FROM jsonb_to_recordset($3::jsonb) AS x(node_id text, ord int, hash text, text text)
     ON CONFLICT (organization, project, node_id, ord) DO UPDATE SET hash = excluded.hash, text = excluded.text, embedding = NULL
     WHERE chunk.hash <> excluded.hash`, [...at, JSON.stringify(chunks)]);
}
