import { db } from "./db";
import { UserError } from "./errors";
import { itemsOf, latestRelease, type LibraryItem } from "./library";
import type { FactKey } from "./topics";

export type Scope = { organization: string; project: string };
export type Facts = Partial<Record<FactKey, boolean>>;
export type Product = Scope & { release_id: number; facts: Facts; level: number | null };

/** Produktfragen statt Paragrafen. Ein „Nein“ wird zur Annahme, die ab dann überwacht wird. */
export const QUESTIONS: { key: FactKey; ask: string; yes: string; no: string }[] = [
  { key: "remote_interfaces", ask: "Ist das Produkt über ein Netz erreichbar, z. B. Ethernet, MQTT oder Funk?", yes: "Hat eine Fernschnittstelle", no: "Keine Fernschnittstelle" },
  { key: "cloud_connected", ask: "Ist das Produkt mit einer Cloud oder dem Internet verbunden?", yes: "Mit Cloud oder Internet verbunden", no: "Keine Verbindung zu Cloud oder Internet" },
  { key: "has_updates", ask: "Lässt sich nach der Auslieferung neue Software einspielen?", yes: "Software-Updates möglich", no: "Keine Software-Updates nach Auslieferung" },
  { key: "has_auth", ask: "Müssen sich Menschen oder Geräte am Produkt anmelden?", yes: "Hat eine Anmeldung", no: "Keine Anmeldung" },
  { key: "personal_data", ask: "Verarbeitet das Produkt personenbezogene Daten?", yes: "Verarbeitet personenbezogene Daten", no: "Keine personenbezogenen Daten" },
  { key: "is_platform", ask: "Ist es eine Plattform, auf der andere Produkte aufbauen?", yes: "Ist eine Plattform", no: "Keine Plattform" },
];
export const question = (key: FactKey) => QUESTIONS.find((q) => q.key === key)!;

/** Vorschlagsregeln SL-R1 bis SL-R3 aus dem Konzept. Fehlt ein Fakt, gibt es keinen Vorschlag. */
export function suggestLevel(f: Facts): number | null {
  if (f.remote_interfaces || f.cloud_connected) return 2;
  return f.remote_interfaces === false && f.cloud_connected === false ? 1 : null;
}

export type Applicability = "applies" | "not_applicable" | "open";
export function applicability(i: LibraryItem, p: Pick<Product, "facts" | "level">): Applicability {
  if (!p.level) return "open";
  if (p.level < i.minLevel) return "not_applicable";
  if (!i.platform) return "applies";
  return p.facts.is_platform === undefined ? "open" : p.facts.is_platform ? "applies" : "not_applicable";
}
export function because(i: LibraryItem, p: Pick<Product, "facts" | "level">): string {
  if (!p.level) return "Die Sicherheitsstufe ist noch nicht festgelegt.";
  if (p.level < i.minLevel) return `Gilt erst ab SL-C ${i.minLevel}, festgelegt ist SL-C ${p.level}.`;
  if (i.platform) return p.facts.is_platform === undefined ? "Offen, ob es eine Plattform ist." : p.facts.is_platform ? "Gilt, weil es eine Plattform ist." : "Gilt nur für Plattformen.";
  return `Gilt ab SL-C ${i.minLevel}, festgelegt ist SL-C ${p.level}.`;
}

export async function product(s: Scope): Promise<Product | undefined> {
  return (await db.query("SELECT * FROM product WHERE organization = $1 AND project = $2", [s.organization, s.project])).rows[0];
}

/** Bindet das Projekt an den neuesten Library-Stand. Danach wechselt der Stand nur durch eine Entscheidung. */
export async function pinProduct(s: Scope) {
  const r = await latestRelease();
  if (r)
    await db.query("INSERT INTO product (organization, project, release_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", [s.organization, s.project, r.id]);
  return product(s);
}

export async function decide(s: Scope, d: { signalId?: string; action: string; title: string; rationale: string; by: string }) {
  const { rows } = await db.query(
    `INSERT INTO decision (organization, project, signal_id, action, title, rationale, decided_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
    [s.organization, s.project, d.signalId ?? null, d.action, d.title, d.rationale, d.by]);
  return rows[0].id as number;
}

export function checkLevel(level: unknown, facts: Facts): number {
  const n = Number(level), min = suggestLevel(facts);
  if (![1, 2, 3, 4].includes(n)) throw new UserError("Bitte eine Sicherheitsstufe von 1 bis 4 wählen.");
  if (min && n < min)
    throw new UserError(`Nach den Antworten ist mindestens SL-C ${min} nötig. Weniger geht nur mit dem Security-Team, das ist im POC nicht vorgesehen.`);
  return n;
}

export async function saveProfile(s: Scope, body: any) {
  const p = await product(s);
  if (!p) throw new UserError("Verbinde zuerst ein Projekt.");
  const facts: Facts = {};
  for (const q of QUESTIONS) {
    if (typeof body.facts?.[q.key] !== "boolean") throw new UserError(`Noch offen: ${q.ask}`);
    facts[q.key] = body.facts[q.key];
  }
  const level = checkLevel(body.level, facts), { rationale, by } = signed(body);
  const id = await decide(s, { action: "profile", title: `Produktprofil festgelegt: SL-C ${level}`, rationale, by });
  await db.query("UPDATE product SET facts = $3, level = $4 WHERE organization = $1 AND project = $2", [s.organization, s.project, facts, level]);
  return id;
}

export function signed(body: any) {
  const rationale = String(body.rationale ?? "").trim(), by = String(body.by ?? "").trim();
  if (!rationale) throw new UserError("Bitte kurz begründen. Ohne Grund wird nichts festgehalten.");
  if (!by) throw new UserError("Bitte Name oder Rolle angeben.");
  return { rationale, by };
}

export async function requirements(p: Product) {
  return (await itemsOf(p.release_id)).map((item) => ({ item, applicability: applicability(item, p), because: because(item, p) }));
}
