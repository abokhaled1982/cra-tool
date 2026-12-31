import { db, transaction } from "./db";
import { UserError } from "./errors";
import { diffReleases, itemsOf, type LibraryItem, type ReleaseDiff } from "./library";
import { applicability, checkLevel, product, question, signed, suggestLevel, type Product, type Scope } from "./product";
import { TOPIC, type FactKey, type Topic } from "./topics";
import type { SignalRow, Verdict } from "./triage";

export type Item = { key: string; state: "affected" | "unaffected" | "undecidable"; rule: number; reason: string };
export type Result = {
  summary: string;
  broken: { fact: FactKey; statement: string; proof: string }[];
  level: { from: number; to: number } | null;
  questions: string[];
  items: Item[];
};
type Assessed = { stage: 1 | 2 | 3; status: "open" | "done"; result: Result };

const label = (t: Topic) => TOPIC[t].label;
const LOCAL: Topic[] = ["dependency", "docs", "config"];

/** Bewertet jede Pflicht nach der ersten zutreffenden Regel (Konzept 8.3). „Unberührt“ gibt es nur mit Beleg. */
export function assess(v: Verdict, p: Product, items: LibraryItem[]): Assessed {
  if (!p.level)
    return {
      stage: 2, status: "open",
      result: {
        summary: "Nicht entscheidbar: Das Produktprofil fehlt noch.", broken: [], level: null,
        questions: ["Beantworte zuerst die Produktfragen unter „Du und dein Team“."],
        items: items.map((i) => ({ key: i.key, state: "undecidable", rule: 5, reason: "Die Sicherheitsstufe ist noch nicht festgelegt." })),
      },
    };
  const topics = [...new Set(v.matches.map((m) => m.topic))];
  const found: Partial<Record<FactKey, Verdict["matches"][number]>> = {};
  for (const m of v.matches) {
    const f = TOPIC[m.topic].fact;
    if (f) found[f] ??= m;
  }
  const keys = Object.keys(found) as FactKey[];
  const broken = keys.filter((k) => p.facts[k] === false).map((k) => ({
    fact: k, statement: question(k).no, proof: `„${found[k]!.term}“ in ${found[k]!.where}: ${found[k]!.excerpt}`,
  }));
  const to = suggestLevel({ ...p.facts, ...Object.fromEntries(keys.map((k) => [k, true])) });
  const level = broken.length && to && to > p.level ? { from: p.level, to } : null;

  const questions: string[] = [];
  if (broken.some((b) => b.fact === "cloud_connected"))
    questions.push("Gehört das Cloud-Backend zum Produkt (Datenfernverarbeitung, CRA Art. 3)?");
  if (broken.some((b) => b.fact === "cloud_connected" || b.fact === "remote_interfaces"))
    questions.push("Stimmt die CRA-Klasse noch (CRA Art. 7 und 8)?");
  if (!topics.length) questions.push("Der Inhalt war nicht vollständig lesbar. Bitte selbst ansehen.");

  const changed = topics.map(label).join(", ");
  const list = items.map((i): Item => {
    const a = applicability(i, p), common = i.topics.filter((t) => topics.includes(t));
    if (a === "open") return { key: i.key, state: "undecidable", rule: 5, reason: "Es ist offen, ob diese Pflicht gilt." };
    if (a === "not_applicable") {
      if (level && i.minLevel > level.from && i.minLevel <= level.to && (!i.platform || p.facts.is_platform))
        return { key: i.key, state: "affected", rule: 1, reason: `Galt nicht, weil SL-C ${level.from} festgelegt ist. Dieser Grund trägt nicht mehr: Ab SL-C ${i.minLevel} wäre sie Pflicht.` };
      return i.platform && i.minLevel <= (level?.to ?? p.level!)
        ? { key: i.key, state: "unaffected", rule: 3, reason: "Gilt nur für Plattformen, daran ändert sich nichts." }
        : { key: i.key, state: "unaffected", rule: 3, reason: `Gilt erst ab SL-C ${i.minLevel}. ${level ? `Auch der neue Vorschlag ist nur SL-C ${level.to}.` : `Es bleibt bei SL-C ${p.level}.`}` };
    }
    if (common.length)
      return { key: i.key, state: "affected", rule: 4, reason: `Gilt weiter, hängt aber am geänderten Thema ${common.map(label).join(", ")}. Umsetzung und Nachweis prüfen.` };
    if (!topics.length || !i.topics.length)
      return { key: i.key, state: "undecidable", rule: 5, reason: topics.length ? "Dieser Baustein ist noch keinem Thema zugeordnet." : "Unklar, was sich geändert hat." };
    if (i.topics.includes("process"))
      return { key: i.key, state: "unaffected", rule: 3, reason: "Prozesspflicht: gilt für jedes Produkt, unabhängig vom Inhalt der Änderung." };
    return { key: i.key, state: "unaffected", rule: 3, reason: `Gilt weiter ab SL-C ${i.minLevel}. Hängt an ${i.topics.map(label).join(", ")}, geändert wurde ${changed}.` };
  });
  const affected = list.filter((i) => i.state === "affected").length;
  const stage = broken.length ? 3 : topics.length && topics.every((t) => LOCAL.includes(t)) ? 1 : 2;
  return {
    stage, status: stage > 1 && (affected || questions.length) ? "open" : "done",
    result: {
      summary: broken.length
        ? `Annahme gebrochen: ${broken.map((b) => `„${b.statement}“`).join(" und ")}.`
        : affected ? `${affected} ${affected === 1 ? "Pflicht hängt" : "Pflichten hängen"} an ${changed}.` : "Keine Pflicht ist betroffen.",
      broken, level, questions, items: list,
    },
  };
}

export async function assessLibrary(p: Product, to: number): Promise<Assessed> {
  const d: ReleaseDiff = await diffReleases(p.release_id, to);
  const [old, next] = await Promise.all([itemsOf(p.release_id), itemsOf(to)]);
  const all = new Map([...old, ...next].map((i) => [i.key, i]));
  const items = [...all.values()].map((i): Item => {
    const how = d.added.includes(i.key) ? "Neu im Stand" : d.changed.includes(i.key) ? "Im neuen Stand geändert" : d.removed.includes(i.key) ? "Entfällt im neuen Stand" : "";
    if (!how) return { key: i.key, state: "unaffected", rule: 3, reason: "In beiden Ständen gleich, Prüfsumme identisch." };
    const a = applicability(i, p);
    return a === "not_applicable"
      ? { key: i.key, state: "unaffected", rule: 3, reason: `${how}, gilt für euch aber nicht.` }
      : { key: i.key, state: a === "open" ? "undecidable" : "affected", rule: a === "open" ? 5 : 2, reason: `${how}.` };
  });
  const n = items.filter((i) => i.state === "affected").length;
  return {
    stage: 2, status: "open",
    result: { summary: n ? `Der neue Library-Stand ändert ${n} eurer Pflichten.` : "Der neue Library-Stand ändert keine eurer Pflichten.", broken: [], level: null, questions: [], items },
  };
}

const SIGNAL = "s.organization = $1 AND s.project = $2";

/** Bewertet alles, was durch die Triage kam und noch nicht entschieden ist. */
export async function evaluate(s: Scope) {
  const p = await product(s);
  if (!p) return;
  const items = await itemsOf(p.release_id);
  const { rows } = await db.query(
    `SELECT s.*, t.outcome, t.reason, t.matches FROM signal s JOIN triage t ON t.signal_id = s.id
     LEFT JOIN assessment a ON a.signal_id = s.id
     WHERE ${SIGNAL} AND t.outcome <> 'stop' AND (a.status IS NULL OR a.status IN ('open', 'done'))
     ORDER BY s.id`, [s.organization, s.project]);
  for (const r of rows as (SignalRow & Verdict)[]) {
    let done: Assessed;
    if (r.kind === "library") {
      const to = Number(r.external_id);
      if (to <= p.release_id) {
        await db.query("UPDATE assessment SET status = 'superseded' WHERE signal_id = $1", [r.id]);
        continue;
      }
      done = await assessLibrary(p, to);
    } else {
      done = assess(r, p, items);
      if (r.outcome === "express")
        done = { stage: 3, status: "open", result: { ...done.result, summary: "Meldung über eine aktiv ausgenutzte Schwachstelle.", questions: ["Ist euer Produkt wirklich betroffen? Dann verlangt CRA Art. 14 eine Frühwarnung binnen 24 Stunden ab Kenntnis.", ...done.result.questions] } };
    }
    await db.query(
      `INSERT INTO assessment (signal_id, stage, status, result) VALUES ($1,$2,$3,$4)
       ON CONFLICT (signal_id) DO UPDATE SET stage = $2, status = $3, result = $4, evaluated_at = now()`,
      [r.id, done.stage, done.status, JSON.stringify(done.result)]);
  }
  // Nur der neueste Stand eines Elements bleibt offen.
  await db.query(
    `UPDATE assessment a SET status = 'superseded' FROM signal s
     WHERE s.id = a.signal_id AND ${SIGNAL} AND a.status = 'open' AND EXISTS (
       SELECT 1 FROM signal n JOIN assessment na ON na.signal_id = n.id
       WHERE n.organization = s.organization AND n.project = s.project AND n.kind = s.kind AND n.id > s.id
         AND (n.external_id = s.external_id OR n.kind = 'library'))`, [s.organization, s.project]);
}

const ACTIONS: Record<string, { title: (a: any) => string; when: (a: any) => boolean }> = {
  accept: { title: (a) => `Annahme gilt nicht mehr: ${a.result.broken.map((b: any) => b.statement).join(", ")}`, when: (a) => a.kind !== "library" && a.result.broken.length > 0 },
  reject: { title: () => "Annahmen gelten weiter", when: (a) => a.kind !== "library" && a.result.broken.length > 0 },
  reviewed: { title: () => "Geprüft, Pflichten bleiben erfüllt oder sind eingeplant", when: (a) => a.kind !== "library" && !a.result.broken.length && a.outcome !== "express" },
  adopt: { title: () => "Neuen Library-Stand übernommen", when: (a) => a.kind === "library" },
  later: { title: () => "Neuen Library-Stand zurückgestellt", when: (a) => a.kind === "library" },
  warned: { title: () => "Frühwarnung nach Art. 14 außerhalb des Tools gesendet", when: (a) => a.outcome === "express" },
  no_emergency: { title: () => "Kein Notfall nach Art. 14", when: (a) => a.outcome === "express" },
};

export async function decideSignal(s: Scope, body: any) {
  const { rationale, by } = signed(body), p = await product(s);
  const { rows } = await db.query(
    `SELECT s.id, s.kind, s.external_id, s.title, a.status, a.result, t.outcome FROM signal s
     JOIN assessment a ON a.signal_id = s.id JOIN triage t ON t.signal_id = s.id
     WHERE ${SIGNAL} AND s.id = $3`, [s.organization, s.project, Number(body.signalId) || 0]);
  const a = rows[0], action = Object.hasOwn(ACTIONS, body.action) ? ACTIONS[body.action] : undefined;
  if (!p || !a || a.status !== "open") throw new UserError("Diese Entscheidung ist nicht mehr offen.");
  if (!action?.when(a)) throw new UserError("Diese Entscheidung passt nicht zur Bewertung.");
  if (!p.level && a.kind !== "library" && a.outcome !== "express") throw new UserError("Beantworte zuerst die Produktfragen.");
  let title = action.title(a), facts = p.facts, level = p.level, release = p.release_id;
  if (body.action === "accept") {
    facts = { ...facts, ...Object.fromEntries(a.result.broken.map((b: any) => [b.fact, true])) };
    level = checkLevel(body.level ?? level, facts);
    title += `. Es gilt SL-C ${level}`;
  }
  if (body.action === "adopt") release = Number(a.external_id);
  await transaction(async (c) => {
    const { rows } = await c.query(
      `INSERT INTO decision (organization, project, signal_id, action, title, rationale, decided_by) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [s.organization, s.project, a.id, body.action, title, rationale, by]);
    await c.query("UPDATE assessment SET status = 'decided', decision_id = $2 WHERE signal_id = $1", [a.id, rows[0].id]);
    await c.query("UPDATE product SET facts = $3, level = $4, release_id = $5 WHERE organization = $1 AND project = $2", [s.organization, s.project, facts, level, release]);
  });
}
