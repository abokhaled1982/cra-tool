import { checkConnection } from "../../lib/azureDevOps";
import { listRepositories } from "../../lib/azureRepos";
import {
  readBuildSignals,
  readPullRequestSignals,
  readWorkItemSignals,
  type SignalKind,
  type SignalPage,
} from "../../lib/azureSignals";
import type { AzureSettings } from "../../types";
import { db } from "./db";
import { decrypt, encrypt } from "./secret";

export const DAYS = 14;

export class UserError extends Error {}

const READERS: Record<
  SignalKind,
  (s: AzureSettings, days: number) => Promise<SignalPage>
> = {
  workitem: readWorkItemSignals,
  pullrequest: readPullRequestSignals,
  build: readBuildSignals,
};
const KINDS = Object.keys(READERS) as SignalKind[];

type SourceReport = { error?: string; truncated?: boolean };
type Report = {
  sources?: Partial<Record<SignalKind, SourceReport>>;
  repositories?: string[];
};

/** Offene Pull Requests zählen auch dann, wenn sie älter sind: Sie können neue Commits enthalten. */
const recent = (days: string) =>
  `(occurred_at >= now() - make_interval(days => ${days})
    OR kind = 'pullrequest' AND received_at >= now() - make_interval(days => ${days}))`;

/** Ein Link genügt: jede Adresse aus dem Projekt nennt Organisation und Projekt. */
export function parseProjectLink(link: string) {
  try {
    const raw = link.trim();
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    const old = url.hostname.match(/^([^.]+)\.visualstudio\.com$/i);
    if (old && parts[0]?.toLowerCase() === "defaultcollection") parts.shift();
    const [organization, project] = old
      ? [old[1], parts[0]]
      : url.hostname.toLowerCase() === "dev.azure.com"
        ? parts
        : [];
    if (organization && project && !project.startsWith("_"))
      return { organization, project };
  } catch {
    // Kein gültiger Link: gleiche Antwort wie bei einer fremden Adresse.
  }
  return null;
}

async function current() {
  const { rows } = await db.query("SELECT * FROM connection");
  return rows[0] as
    | {
        organization: string;
        project: string;
        pat_encrypted: string;
        last_sync_at: Date | null;
        report: Report;
      }
    | undefined;
}

export async function connect(link: string, pat: string) {
  const target = parseProjectLink(link);
  if (!target)
    throw new UserError(
      "Der Link nennt kein Projekt. Beispiel: https://dev.azure.com/organisation/projekt",
    );
  const token = pat.trim();
  const check = await checkConnection(target.organization, target.project, token);
  if (!check.ok) throw new UserError(check.reason);
  await db.query(
    `INSERT INTO connection (id, organization, project, pat_encrypted)
     VALUES (1, $1, $2, $3)
     ON CONFLICT (id) DO UPDATE SET organization = $1, project = $2,
       pat_encrypted = $3, last_sync_at = NULL, report = '{}'`,
    [target.organization, check.projectName, encrypt(token)],
  );
  return sync();
}

export async function disconnect() {
  await db.query("DELETE FROM connection");
}

/** Liest alle Quellen. Fällt eine aus, liefern die anderen trotzdem. */
export async function sync() {
  const c = await current();
  if (!c) throw new UserError("Es ist noch kein Projekt verbunden.");
  let personalAccessToken: string;
  try {
    personalAccessToken = decrypt(c.pat_encrypted);
  } catch {
    throw new UserError(
      "Der gespeicherte PAT ist nicht mehr lesbar. Bitte trennen und neu verbinden.",
    );
  }
  const settings: AzureSettings = {
    organization: c.organization,
    project: c.project,
    personalAccessToken,
  };
  const sources: Report["sources"] = {};
  let added = 0;
  const [repositories] = await Promise.all([
    listRepositories(settings).then(
      (list) => list.map((r) => r.name),
      () => [] as string[],
    ),
    ...KINDS.map(async (kind) => {
      try {
        const page = await READERS[kind](settings, DAYS);
        for (const s of page.signals) {
          const { rowCount } = await db.query(
            `INSERT INTO signal (organization, project, kind, external_id, version,
               title, detail, actor, url, occurred_at, raw)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT DO NOTHING`,
            [c.organization, c.project, s.kind, s.externalId, s.version, s.title,
              s.detail, s.actor, s.url, s.occurredAt, JSON.stringify(s.raw)],
          );
          added += rowCount ?? 0;
        }
        sources[kind] = { truncated: page.truncated };
      } catch (e) {
        sources[kind] = { error: (e as Error).message };
      }
    }),
  ]);
  await db.query(
    `UPDATE connection SET last_sync_at = now(), report = $3
     WHERE organization = $1 AND project = $2`,
    [c.organization, c.project, JSON.stringify({ sources, repositories })],
  );
  return { ...(await overview()), added };
}

export async function overview() {
  const c = await current();
  if (!c) return { connection: null, days: DAYS, repositories: [], sources: [] };
  const { rows } = await db.query(
    `SELECT kind, count(*)::int AS count FROM signal
     WHERE organization = $1 AND project = $2
       AND ${recent("$3")} GROUP BY kind`,
    [c.organization, c.project, DAYS],
  );
  return {
    connection: {
      organization: c.organization,
      project: c.project,
      lastSyncAt: c.last_sync_at,
    },
    days: DAYS,
    repositories: c.report.repositories ?? [],
    sources: KINDS.map((kind) => ({
      kind,
      count: (rows.find((r) => r.kind === kind)?.count as number) ?? 0,
      error: c.report.sources?.[kind]?.error ?? null,
      truncated: c.report.sources?.[kind]?.truncated ?? false,
    })),
  };
}

export async function signals(kind?: string) {
  const c = await current();
  if (!c) return [];
  const { rows } = await db.query(
    `SELECT id::int, kind, external_id AS "externalId", version, title, detail,
       actor, url, occurred_at AS "occurredAt"
     FROM signal
     WHERE organization = $1 AND project = $2 AND ($3::text IS NULL OR kind = $3)
       AND ${recent("$4")}
     ORDER BY occurred_at DESC, id DESC LIMIT 200`,
    [c.organization, c.project, kind ?? null, DAYS],
  );
  return rows;
}
