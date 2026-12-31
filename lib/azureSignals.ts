import type { AzureSettings } from "../types";

/** Liest nur. Jede Quelle liefert ihre Änderungen in derselben Form: als Signal. */
export type SignalKind = "workitem" | "pullrequest" | "build";

export type ChangedFile = { path: string; added: string[] };
export type RepoDocument = { path: string; repository: string; url: string; text: string };

export type Signal = {
  kind: SignalKind;
  externalId: string;
  /** Ändert sich mit jedem neuen Stand. Zusammen mit externalId zählt so nichts doppelt. */
  version: string;
  title: string;
  detail: string;
  actor: string;
  url: string;
  occurredAt: string;
  raw: unknown;
};

export type SignalPage = { signals: Signal[]; truncated: boolean };

const WORK_ITEM_LIMIT = 200;
const PAGE_LIMIT = 100;

const webBase = (s: AzureSettings) =>
  `https://dev.azure.com/${encodeURIComponent(s.organization)}/${encodeURIComponent(s.project)}`;

async function request(
  settings: AzureSettings,
  path: string,
  scope: string,
  body?: unknown,
): Promise<Response> {
  const response = await fetch(`${webBase(settings)}/_apis/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Basic ${btoa(`:${settings.personalAccessToken}`)}`,
      Accept: path.includes("$format=text") ? "text/plain" : "application/json",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  // Ohne gültigen PAT antwortet Azure DevOps teils mit 203 und einer HTML-Anmeldeseite.
  if ([203, 401, 403].includes(response.status))
    throw new Error(`Kein Zugriff. Dem PAT fehlt vermutlich „${scope}“.`);
  if (!response.ok)
    throw new Error(`Azure DevOps antwortete mit ${response.status}.`);
  return response;
}

const call = async (...args: Parameters<typeof request>): Promise<any> =>
  (await request(...args)).json();

export async function readWorkItemSignals(
  settings: AzureSettings,
  days: number,
): Promise<SignalPage> {
  const scope = "Work Items (Read)";
  const found = await call(
    settings,
    `wit/wiql?$top=${WORK_ITEM_LIMIT}&api-version=7.1`,
    scope,
    {
      query: `SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project AND [System.ChangedDate] >= @Today - ${days} ORDER BY [System.ChangedDate] DESC`,
    },
  );
  const ids = (found.workItems ?? []).map((w: { id: number }) => w.id);
  if (!ids.length) return { signals: [], truncated: false };
  const data = await call(
    settings,
    "wit/workitemsbatch?api-version=7.1",
    scope,
    { ids, errorPolicy: "Omit" },
  );
  const signals = (data.value ?? []).filter(Boolean).map((w: any): Signal => {
    const f = w.fields ?? {};
    return {
      kind: "workitem",
      externalId: String(w.id),
      version: String(w.rev),
      title: f["System.Title"] ?? `Work Item ${w.id}`,
      detail: `${f["System.WorkItemType"] ?? "Work Item"} · ${f["System.State"] ?? "?"}`,
      actor: f["System.ChangedBy"]?.displayName ?? "",
      url: `${webBase(settings)}/_workitems/edit/${w.id}`,
      occurredAt: f["System.ChangedDate"],
      raw: w,
    };
  });
  return { signals, truncated: ids.length >= WORK_ITEM_LIMIT };
}

export async function readPullRequestSignals(
  settings: AzureSettings,
  days: number,
): Promise<SignalPage> {
  const data = await call(
    settings,
    `git/pullrequests?searchCriteria.status=all&$top=${PAGE_LIMIT}&api-version=7.1`,
    "Code (Read)",
  );
  const since = Date.now() - days * 864e5;
  const all = (data.value ?? []) as any[];
  const signals = all
    .filter(
      (p) =>
        p.status === "active" ||
        Date.parse(p.closedDate ?? p.creationDate) >= since,
    )
    .map((p): Signal => ({
      kind: "pullrequest",
      externalId: String(p.pullRequestId),
      version: `${p.status}:${p.lastMergeSourceCommit?.commitId ?? ""}`,
      title: `PR #${p.pullRequestId}: ${p.title}`,
      detail: `${p.repository?.name ?? "Repository"} · ${p.status}`,
      actor: p.createdBy?.displayName ?? "",
      url: `${webBase(settings)}/_git/${encodeURIComponent(p.repository?.name ?? "")}/pullrequest/${p.pullRequestId}`,
      occurredAt: p.closedDate ?? p.creationDate,
      raw: p,
    }));
  return { signals, truncated: all.length >= PAGE_LIMIT };
}

export async function readBuildSignals(
  settings: AzureSettings,
  days: number,
): Promise<SignalPage> {
  const minTime = new Date(Date.now() - days * 864e5).toISOString();
  const data = await call(
    settings,
    `build/builds?statusFilter=completed&minTime=${encodeURIComponent(minTime)}&queryOrder=finishTimeDescending&$top=${PAGE_LIMIT}&api-version=7.1`,
    "Build (Read)",
  );
  const all = (data.value ?? []) as any[];
  return {
    truncated: all.length >= PAGE_LIMIT,
    signals: all.map((b): Signal => ({
      kind: "build",
      externalId: String(b.id),
      version: `${b.status}:${b.result}`,
      title: `Build ${b.buildNumber ?? b.id}`,
      detail: `${b.definition?.name ?? "Pipeline"} · ${b.result}`,
      actor: b.requestedFor?.displayName ?? "",
      url: `${webBase(settings)}/_build/results?buildId=${b.id}`,
      occurredAt: b.finishTime ?? b.queueTime,
      raw: b,
    })),
  };
}

const TEXT_FILE =
  /(\.(c|cc|cpp|h|hpp|cs|java|kt|py|js|jsx|ts|tsx|go|rs|rb|php|swift|sql|sh|ps1|ya?ml|json|toml|xml|ini|cfg|conf|properties|gradle|tf|bicep|proto|html|css|md|txt|csproj|sln|cmake|lock|mod|sum)|dockerfile|makefile)$/i;
const MAX_FILES = 40;
const MAX_BLOB = 300_000;

/** Neue Zeilen je geänderter Datei im letzten Stand eines Pull Requests. */
export async function readPullRequestChanges(
  settings: AzureSettings,
  repositoryId: string,
  pullRequestId: string,
): Promise<{ files: ChangedFile[]; truncated: boolean }> {
  const scope = "Code (Read)";
  const base = `git/repositories/${repositoryId}`;
  const iterations = await call(settings, `${base}/pullRequests/${pullRequestId}/iterations?api-version=7.1`, scope);
  const last = (iterations.value ?? []).at(-1)?.id;
  if (!last) return { files: [], truncated: false };
  const data = await call(
    settings,
    `${base}/pullRequests/${pullRequestId}/iterations/${last}/changes?$top=500&api-version=7.1`,
    scope,
  );
  const entries = ((data.changeEntries ?? []) as any[]).filter(
    (e) => e.item?.path && !e.item.isFolder && !String(e.changeType).includes("delete"),
  );
  const blob = async (id?: string) => {
    if (!id || /^0+$/.test(id)) return "";
    const response = await request(settings, `${base}/blobs/${id}?$format=text&api-version=7.1`, scope);
    return (await response.text()).slice(0, MAX_BLOB);
  };
  const files: ChangedFile[] = [];
  for (const e of entries.slice(0, MAX_FILES)) {
    const path = String(e.item.path);
    if (!TEXT_FILE.test(path)) {
      files.push({ path, added: [] });
      continue;
    }
    const [now, before] = await Promise.all([blob(e.item.objectId), blob(e.item.originalObjectId)]);
    const known = new Set(before.split(/\r?\n/).map((l) => l.trim()));
    files.push({
      path,
      added: now.split(/\r?\n/).filter((l) => l.trim() && !known.has(l.trim())).slice(0, 2000),
    });
  }
  return { files, truncated: entries.length > MAX_FILES };
}

/** Markdown-Dateien aus den Repositories, als Dokumente für die Knowledge Base. */
export async function readRepositoryDocuments(
  settings: AzureSettings,
  repositories: { id: string; name: string; defaultBranch?: string }[],
  limit = 60,
): Promise<RepoDocument[]> {
  const out: RepoDocument[] = [];
  for (const r of repositories) {
    if (!r.defaultBranch) continue;
    const list = await call(settings, `git/repositories/${r.id}/items?scopePath=/&recursionLevel=Full&api-version=7.1`, "Code (Read)");
    for (const item of (list.value ?? []) as any[]) {
      if (out.length >= limit) return out;
      if (item.isFolder || !/\.md$/i.test(item.path) || /node_modules/.test(item.path)) continue;
      const response = await request(settings, `git/repositories/${r.id}/blobs/${item.objectId}?$format=text&api-version=7.1`, "Code (Read)");
      const text = (await response.text()).slice(0, MAX_BLOB);
      if (text.trim())
        out.push({
          path: item.path,
          repository: r.name,
          url: `${webBase(settings)}/_git/${encodeURIComponent(r.name)}?path=${encodeURIComponent(item.path)}`,
          text,
        });
    }
  }
  return out;
}
