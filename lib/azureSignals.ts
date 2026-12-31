import type { AzureSettings } from "../types";

/** Liest nur. Jede Quelle liefert ihre Änderungen in derselben Form: als Signal. */
export type SignalKind = "workitem" | "pullrequest" | "build";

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

async function call(
  settings: AzureSettings,
  path: string,
  scope: string,
  body?: unknown,
): Promise<any> {
  const response = await fetch(`${webBase(settings)}/_apis/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Basic ${btoa(`:${settings.personalAccessToken}`)}`,
      Accept: "application/json",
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
  return response.json();
}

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
