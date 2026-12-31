export type Kind = "workitem" | "pullrequest" | "build";

export type Tools = {
  connection: {
    organization: string;
    project: string;
    lastSyncAt: string | null;
  } | null;
  days: number;
  repositories: string[];
  sources: {
    kind: Kind;
    count: number;
    error: string | null;
    truncated: boolean;
  }[];
  added?: number;
};

export type Signal = {
  id: number;
  kind: Kind;
  externalId: string;
  version: string;
  title: string;
  detail: string;
  actor: string;
  url: string;
  occurredAt: string;
};

export const KIND: Record<Kind, string> = {
  workitem: "Boards, Work Items",
  pullrequest: "Repos, Pull Requests",
  build: "Pipelines, Builds",
};

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Der Server antwortet nicht. Läuft „npm run dev“?");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null)
    throw new Error(data?.error ?? "Der Server antwortet nicht. Läuft „npm run dev“?");
  return data as T;
}

export const api = {
  tools: () => call<Tools>("/tools"),
  connect: (link: string, pat: string) =>
    call<Tools>("/tools/connect", "POST", { link, pat }),
  sync: () => call<Tools>("/tools/sync", "POST"),
  disconnect: () => call<Tools>("/tools", "DELETE"),
  signals: (kind: Kind | null) =>
    call<Signal[]>(`/signals${kind ? `?kind=${kind}` : ""}`),
};

export const when = (iso: string) =>
  new Date(iso).toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
