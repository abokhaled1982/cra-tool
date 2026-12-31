import type { AzureSettings } from "../../types";
import { db } from "./db";
import { embedMissing } from "./embed";
import { evaluate } from "./engine";
import { rebuildGraph } from "./kb";
import { diffReleases, importLibrary, latestRelease } from "./library";
import { pinProduct, type Scope } from "./product";
import * as tools from "./tools";
import { judge, type SignalRow } from "./triage";

/** Der letzte Durchlauf: welche Leitungen ein neues Signal genommen hat. Die Oberfläche zeigt ihn an. */
export let flow: { id: number; lines: string[]; added: number } = { id: 0, lines: [], added: 0 };

let queue: Promise<unknown> = Promise.resolve();
/** Immer nur ein Durchlauf gleichzeitig, sonst bewerten zwei denselben Stand. */
export function inOrder<T>(work: () => Promise<T>): Promise<T> {
  const next = queue.then(work, work);
  queue = next.catch(() => {});
  return next;
}

export async function scope(): Promise<Scope | null> {
  const c = await tools.current();
  return c ? { organization: c.organization, project: c.project } : null;
}

/** Ein neuer Library-Stand ist selbst ein Signal und durchläuft dieselbe Triage. */
async function noticeRelease(s: Scope) {
  const [p, r] = [await pinProduct(s), await latestRelease()];
  if (!p || !r || r.id <= p.release_id) return;
  await db.query(
    `INSERT INTO signal (organization, project, kind, external_id, version, title, detail, actor, url, occurred_at, raw)
     VALUES ($1,$2,'library',$3,$4,$5,$6,'Generic Library','',$7,$8) ON CONFLICT DO NOTHING`,
    [s.organization, s.project, String(r.id), `von ${p.release_id}`, `Library-Stand ${r.id}`, r.label, r.created_at, JSON.stringify(await diffReleases(p.release_id, r.id))]);
}

/** Triage → Bewertung → Graph. Danach entstehen die Vektoren im Hintergrund. */
export async function process(s: Scope, settings: AzureSettings | null) {
  await noticeRelease(s);
  const { rows } = await db.query(
    `SELECT s.* FROM signal s LEFT JOIN triage t ON t.signal_id = s.id WHERE s.organization = $1 AND s.project = $2 AND t.signal_id IS NULL ORDER BY s.id`,
    [s.organization, s.project]);
  const lines = new Set<string>();
  for (const r of rows as SignalRow[]) {
    if (r.kind === "pullrequest" && !settings) continue;
    const v = await judge(r, settings);
    await db.query("INSERT INTO triage (signal_id, outcome, reason, matches) VALUES ($1,$2,$3,$4)", [r.id, v.outcome, v.reason, JSON.stringify(v.matches)]);
    lines.add(r.kind === "library" ? "ln" : "l1");
    if (v.outcome === "express") ["e1", "e2"].forEach((l) => lines.add(l));
    if (v.outcome !== "stop") ["l2", "k"].forEach((l) => lines.add(l));
  }
  await evaluate(s);
  await rebuildGraph(s);
  if (rows.length) {
    const { rows: open } = await db.query("SELECT 1 FROM assessment WHERE status = 'open' AND signal_id = ANY($1) LIMIT 1", [rows.map((r) => r.id)]);
    if (open.length) lines.add("l4");
    flow = { id: Date.now(), lines: ["ln", "l1", "e1", "e2", "l2", "k", "l4"].filter((l) => lines.has(l)), added: rows.length };
  }
  void embedMissing(s);
}

export const refresh = () => inOrder(async () => {
  const s = await scope();
  if (s) await process(s, await tools.settings().catch(() => null));
});

export const readTools = (documents: boolean) => inOrder(async () => {
  const c = await tools.settings();
  const added = await tools.sync(c, documents);
  await process({ organization: c.organization, project: c.project }, c);
  return added;
});

const SECONDS = Math.max(15, Number(globalThis.process.env.POLL_SECONDS) || 60);
/** Monitoring: liest von selbst weiter, solange ein Projekt verbunden ist. */
export function watch() {
  setTimeout(async () => {
    try {
      if (await scope()) await readTools(false);
    } catch (e) {
      console.error("Monitoring:", (e as Error).message);
    }
    watch();
  }, SECONDS * 1000);
}
export const pollSeconds = SECONDS;

export async function start() {
  if (!(await latestRelease())) await importLibrary().catch((e) => console.error("Library:", e.message));
  await refresh().catch((e) => console.error("Start:", e.message));
  watch();
}
