import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { db, transaction } from "./db";
import { UserError } from "./errors";
import { chapterTopics, checklistTopics, type Topic } from "./topics";

export type LibraryItem = {
  key: string;
  number: string;
  title: string;
  text: string;
  url: string;
  status: string;
  source: "codebeamer" | "spdlc";
  group: string;
  minLevel: number;
  platform: boolean;
  clauses: string[];
  norms: string[];
  evidence: string;
  topics: Topic[];
  hash: string;
};
export type Clause = { key: string; name: string; summary: string };

const path = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const CODEBEAMER = process.env.LIBRARY_FILE ?? path("archive/generic lib/codebeamer_90115_cra_eu.json");
const CHECKLIST = path("server/data/spdlc.json");
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

const clean = (s: string) =>
  s.replace(/\[Bild\]/g, "")
    .replace(/This item must be adapted to your project[^\n]*/g, "")
    .replace(/^\d (?=[A-Z])/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

function clausesFrom(reference: string): string[] {
  const out = new Set<string>();
  for (const m of reference.matchAll(/Teil (I{1,2})\b(?: Nr\. (\d)(?: Buchst\. ([a-m]))?)?/g))
    if (m[2]) out.add([m[1], m[2], m[3]].filter(Boolean).join("."));
  if (/Art\. 13\b/.test(reference)) out.add("Art13");
  if (/Art\. 14\b/.test(reference)) out.add("Art14");
  if (/Anhang II\b/.test(reference)) out.add("AnnexII");
  return [...out];
}

async function readSources(): Promise<{ items: LibraryItem[]; clauses: Clause[]; label: string }> {
  let file: any, checks: any[];
  try {
    file = JSON.parse(await readFile(CODEBEAMER, "utf8"));
    checks = JSON.parse(await readFile(CHECKLIST, "utf8"));
  } catch (e) {
    throw new UserError(`Die Library-Datei ist nicht lesbar: ${(e as Error).message}`);
  }
  const all = file.craAnnexI?.requirements ?? {};
  const clauses: Clause[] = Object.keys(file.craCoverage ?? {}).map((key) => ({
    key,
    name: `CRA ${all[key]?.requirement ?? file.craCoverage[key].requirement}`,
    summary: all[key]?.summary ?? file.craCoverage[key].summary ?? "",
  }));
  const known = new Set(clauses.map((c) => c.key));
  const items: Omit<LibraryItem, "hash">[] = [];
  const walk = (n: any) => {
    const levels = ((n.derivedFrom ?? []) as { title: string }[])
      .map((d) => /IEC 62443-4-2 Level (\d)/.exec(d.title)?.[1]).filter(Boolean).map(Number);
    // Nur Bausteine, die im Lastenheft an einer Sicherheitsstufe hängen, bilden den Anforderungssatz.
    if (levels.length && n.status !== "Rejected" && !n.inTemplatesOrTrash) {
      const map = n.craMapping ?? {};
      items.push({
        key: `CB-${n.id}`, number: n.number, title: n.title, text: clean(n.text ?? ""), url: n.url,
        status: n.status, source: "codebeamer", group: n.path?.at(-1) ?? "", minLevel: Math.min(...levels), platform: false,
        clauses: [...new Set([...(map.explicit ?? []), ...(map.derived ?? [])].map((c: any) => c.target as string))].filter((c) => known.has(c)),
        norms: ((n.references?.iec62443Requirements ?? []) as string[]).map((r) => `IEC 62443-4-2 ${r}`),
        evidence: "", topics: chapterTopics(n.number),
      });
    }
    (n.children ?? []).forEach(walk);
  };
  (file.sections ?? []).forEach((s: any) => walk(s.tree));
  if (!items.length) throw new UserError("Die Library-Datei enthält keine Bausteine mit Sicherheitsstufe.");
  for (const c of checks)
    items.push({
      key: `SPDLC-${sha(c.title).slice(0, 8)}`, number: `SPDLC ${c.phase}`, title: c.title, text: c.text, url: "",
      status: c.added ? "Vorschlag" : "Original", source: "spdlc", group: c.phase,
      minLevel: Number(/SL-C (\d)/.exec(c.condition)?.[1] ?? 1), platform: /platforms/i.test(c.condition),
      clauses: clausesFrom(c.reference).filter((k) => known.has(k)),
      norms: /IEC 62443[^;]*/.test(c.reference) ? [/IEC 62443[^;]*/.exec(c.reference)![0].trim()] : [],
      evidence: c.evidence, topics: checklistTopics(c.title),
    });
  return {
    items: items.map((i) => ({ ...i, hash: sha(JSON.stringify([i.title, i.text, i.minLevel, i.platform, i.clauses])) })),
    clauses,
    label: `codebeamer ${String(file.source?.exportedAt ?? "").slice(0, 10)}, SPDLC-Checkliste`,
  };
}

/** Liest die Quellen ein. Ein neuer Stand entsteht nur, wenn sich der Inhalt geändert hat. */
export async function importLibrary() {
  const { items, clauses, label } = await readSources();
  const digest = sha(JSON.stringify(items.map((i) => [i.key, i.hash]).sort()));
  const last = await latestRelease();
  if (last?.sha256 === digest) return { release: last, created: false };
  await transaction(async (c) => {
    const { rows } = await c.query(
      "INSERT INTO library_release (label, sha256, clauses) VALUES ($1,$2,$3) RETURNING id",
      [label, digest, JSON.stringify(clauses)],
    );
    for (const i of items)
      await c.query("INSERT INTO library_item (release_id, key, hash, data) VALUES ($1,$2,$3,$4)", [rows[0].id, i.key, i.hash, JSON.stringify(i)]);
  });
  return { release: (await latestRelease())!, created: true };
}

export type Release = { id: number; label: string; sha256: string; clauses: Clause[]; created_at: Date };
export async function latestRelease(): Promise<Release | undefined> {
  return (await db.query("SELECT * FROM library_release ORDER BY id DESC LIMIT 1")).rows[0];
}
export async function release(id: number): Promise<Release> {
  return (await db.query("SELECT * FROM library_release WHERE id = $1", [id])).rows[0];
}
export async function itemsOf(releaseId: number): Promise<LibraryItem[]> {
  const { rows } = await db.query("SELECT data FROM library_item WHERE release_id = $1", [releaseId]);
  const order = (i: LibraryItem) => (i.source === "codebeamer" ? i.number.split(".").map((n) => n.padStart(3, "0")).join(".") : `z${i.group}`);
  return rows.map((r) => r.data as LibraryItem).sort((a, b) => order(a).localeCompare(order(b)));
}

export type ReleaseDiff = { added: string[]; removed: string[]; changed: string[] };
export async function diffReleases(from: number, to: number): Promise<ReleaseDiff> {
  const { rows } = await db.query(
    `SELECT coalesce(a.key, b.key) AS key, a.hash AS old, b.hash AS new
     FROM (SELECT * FROM library_item WHERE release_id = $1) a
     FULL JOIN (SELECT * FROM library_item WHERE release_id = $2) b USING (key)
     WHERE a.hash IS DISTINCT FROM b.hash`, [from, to]);
  return {
    added: rows.filter((r) => !r.old).map((r) => r.key),
    removed: rows.filter((r) => !r.new).map((r) => r.key),
    changed: rows.filter((r) => r.old && r.new).map((r) => r.key),
  };
}
