import { readPullRequestChanges } from "../../lib/azureSignals";
import type { AzureSettings } from "../../types";
import { db } from "./db";
import type { ReleaseDiff } from "./library";
import { matchLine, type Match } from "./topics";

export type SignalRow = {
  id: string;
  kind: "workitem" | "pullrequest" | "build" | "library";
  external_id: string;
  version: string;
  title: string;
  detail: string;
  url: string;
  occurred_at: Date;
  received_at: Date;
  raw: any;
};
export type Verdict = { outcome: "stop" | "engine" | "express"; reason: string; matches: Match[] };

const strip = (html: string) =>
  html.replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const lines = (text: string) => text.split(/\r?\n|(?<=[.!?])\s+/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);

const FIELDS: [string, string][] = [
  ["System.Title", "Titel"], ["System.Description", "Beschreibung"],
  ["Microsoft.VSTS.Common.AcceptanceCriteria", "Akzeptanzkriterien"],
  ["Microsoft.VSTS.TCM.ReproSteps", "Schritte"], ["System.Tags", "Tags"],
];
export const workItemText = (raw: any) =>
  FIELDS.map(([f, name]) => [name, strip(String(raw?.fields?.[f] ?? ""))] as const).filter(([, t]) => t.trim());

const MANIFEST = /(^|\/)(package(-lock)?\.json|yarn\.lock|pnpm-lock\.yaml|requirements[^/]*\.txt|poetry\.lock|pyproject\.toml|pom\.xml|build\.gradle(\.kts)?|go\.(mod|sum)|cargo\.(toml|lock)|conanfile\.\w+|vcpkg\.json|dockerfile|[^/]+\.csproj|packages\.config)$/i;
const LOCK = /(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|poetry\.lock|go\.sum|cargo\.lock)$/i;
const PROSE = /\.(md|txt|rst|adoc)$/i;
const isComment = (path: string, line: string) =>
  /^\s*(\/\/|\/\*|\*|<!--)/.test(line) || (/\.(py|ya?ml|sh|toml|ini|cfg|conf|properties)$/i.test(path) && /^\s*#/.test(line));

const EXPLOITED = /\b(aktiv (ausgenutzt\w*|angegriffen\w*)|wird (bereits )?ausgenutzt|(actively|being) exploited|exploited in the wild|known exploited)\b/i;

function verdict(matches: Match[], text: string[], what: string): Verdict {
  const hit = text.find((l) => EXPLOITED.test(l));
  if (hit && matches.some((m) => m.topic === "vuln"))
    return { outcome: "express", reason: "Eine Schwachstelle wird offenbar aktiv ausgenutzt. Das geht sofort ans PSIRT.", matches };
  // Je Thema genügt der erste Fund als Beleg.
  const first = [...new Map([...matches].reverse().map((m) => [m.topic, m])).values()].reverse();
  return first.length
    ? { outcome: "engine", reason: `Berührt: ${first.map((m) => `„${m.term}“`).slice(0, 5).join(", ")}.`, matches: first }
    : { outcome: "stop", reason: `Rauschen: ${what} enthält nichts, was eine Vorgabe berührt.`, matches: [] };
}

async function workItem(s: SignalRow): Promise<Verdict> {
  if (/^removed$/i.test(s.raw?.fields?.["System.State"] ?? ""))
    return { outcome: "stop", reason: "Das Work Item wurde entfernt.", matches: [] };
  const { rows } = await db.query(
    `SELECT p.raw FROM signal p JOIN signal s ON s.id = $1
     WHERE p.organization = s.organization AND p.project = s.project AND p.kind = s.kind
       AND p.external_id = s.external_id AND p.version::int < s.version::int
     ORDER BY p.version::int DESC LIMIT 1`, [s.id]);
  const before = new Set(rows[0] ? workItemText(rows[0].raw).flatMap(([, t]) => lines(t)) : []);
  const fresh = workItemText(s.raw).flatMap(([where, t]) => lines(t).filter((l) => !before.has(l)).map((l) => ({ where, l })));
  if (!fresh.length)
    return { outcome: "stop", reason: "Rauschen: Nur Felder wie Status oder Zuständigkeit haben sich geändert.", matches: [] };
  return verdict(fresh.flatMap(({ where, l }) => matchLine(l, where)), fresh.map((f) => f.l), rows[0] ? "der neue Text" : "der Text");
}

async function pullRequest(s: SignalRow, settings: AzureSettings): Promise<Verdict> {
  if (s.raw?.status === "abandoned")
    return { outcome: "stop", reason: "Der Pull Request wurde verworfen.", matches: [] };
  const own = [["Titel", s.raw?.title ?? ""], ["Beschreibung", s.raw?.description ?? ""]]
    .flatMap(([where, t]) => lines(t).map((l) => ({ where, l })));
  let files;
  try {
    files = await readPullRequestChanges(settings, s.raw.repository.id, s.external_id);
  } catch (e) {
    return { outcome: "engine", reason: `Der Code war nicht lesbar (${(e as Error).message}) Deshalb nicht aussortiert.`, matches: own.flatMap((o) => matchLine(o.l, o.where)) };
  }
  const matches: Match[] = own.flatMap((o) => matchLine(o.l, o.where));
  const read: string[] = own.map((o) => o.l);
  for (const f of files.files) {
    if (MANIFEST.test(f.path)) matches.push({ topic: "dependency", term: f.path.split("/").pop()!, where: f.path, excerpt: f.added[0]?.trim().slice(0, 180) ?? "" });
    if (LOCK.test(f.path)) continue;
    if (PROSE.test(f.path)) {
      // Text über eine Funktion ist noch keine Funktion: Doku allein bricht keine Annahme.
      const hit = f.added.map((l) => matchLine(l, f.path)).find((m) => m.length);
      if (hit) matches.push({ ...hit[0], topic: "docs" });
      continue;
    }
    const code = f.added.filter((l) => !isComment(f.path, l));
    matches.push(...matchLine(f.path.replace(/[/.]/g, " "), f.path).filter(() => code.length), ...code.flatMap((l) => matchLine(l, f.path)));
    read.push(...code);
  }
  if (files.truncated && !matches.length)
    return { outcome: "engine", reason: "Sehr großer Pull Request, nicht vollständig gelesen. Deshalb nicht aussortiert.", matches };
  return verdict(matches, read, "die Änderung");
}

export async function judge(s: SignalRow, settings: AzureSettings | null): Promise<Verdict> {
  if (s.kind === "workitem") return workItem(s);
  if (s.kind === "pullrequest") return pullRequest(s, settings!);
  if (s.kind === "build")
    return { outcome: "stop", reason: `Build ${s.raw?.result === "succeeded" ? "erfolgreich" : "nicht erfolgreich"}. Er bringt keinen neuen Inhalt, der kam schon mit dem Pull Request.`, matches: [] };
  const d = s.raw as ReleaseDiff, n = d.added.length + d.changed.length + d.removed.length;
  return { outcome: "engine", reason: `${n} ${n === 1 ? "Baustein ist" : "Bausteine sind"} neu, geändert oder entfallen.`, matches: [] };
}
