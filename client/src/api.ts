export type Kind = "workitem" | "pullrequest" | "build";
export type SignalKind = Kind | "library";

export type Tools = {
  connection: { organization: string; project: string; lastSyncAt: string | null } | null;
  days: number;
  repositories: string[];
  sources: { kind: Kind; count: number; error: string | null; truncated: boolean }[];
};
export type State = {
  tools: Tools;
  library: { latest: number; label: string; items: number } | null;
  flow: { id: number; lines: string[]; added: number };
  pollSeconds: number;
  project: {
    triage: { total: number; stop: number; engine: number; express: number };
    engine: { open: number; total: number; stage: number; deadline: string | null };
    kb: { nodes: number; edges: number; chunks: number; embedded: number; error: string };
    product: { release: number; facts: Record<string, boolean>; level: number | null; applies: number | null } | null;
  } | null;
  added?: number;
  created?: boolean;
};
export type Signal = {
  id: number; kind: Kind; externalId: string; version: string; title: string; detail: string; actor: string; url: string; occurredAt: string;
};
export type Match = { topic: string; label?: string; term: string; where: string; excerpt: string };
export type Triaged = {
  id: number; kind: SignalKind; title: string; detail: string; url: string; occurredAt: string;
  outcome: "stop" | "engine" | "express"; reason: string; matches: Match[];
};
export type ItemState = "affected" | "unaffected" | "undecidable";
export type Assessment = {
  id: number; kind: SignalKind; externalId: string; title: string; url: string; occurredAt: string;
  outcome: "engine" | "express"; reason: string; matches: Match[]; stage: 1 | 2 | 3; status: "open" | "done" | "decided";
  result: {
    summary: string;
    broken: { fact: string; statement: string; proof: string }[];
    level: { from: number; to: number } | null;
    questions: string[];
  };
  counts: Record<ItemState, number>;
  decisionTitle: string | null; rationale: string | null; decidedBy: string | null; decidedAt: string | null;
};
export type AssessedItem = { key: string; title: string; url: string; state: ItemState; rule: number; reason: string };
export type Product = {
  questions: { key: string; ask: string }[];
  facts: Record<string, boolean>;
  level: number | null;
  decisions: { id: number; title: string; rationale: string; decidedBy: string; decidedAt: string }[];
};
export type LibraryItem = {
  key: string; number: string; title: string; text: string; url: string; status: string; source: "codebeamer" | "spdlc"; group: string;
  minLevel: number; platform: boolean; evidence: string; norms: string[]; clauses: string[]; topics: string[];
  applicability: "applies" | "not_applicable" | "open" | null; because: string;
};
export type Library = {
  release: { id: number; label: string; sha256: string; createdAt: string } | null;
  latest: number | null;
  items: LibraryItem[];
};
export type Area = "W" | "P" | "C" | "U" | "D";
export type GraphNode = { id: string; area: Area; type: string; title: string; state: string; tone: string };
export type Graph = { nodes: GraphNode[]; edges: { a: string; b: string; relation: string; hot: boolean }[] };
export type NodeDetail = GraphNode & { text: string; source: string; url: string; authority: string };
export type Answer = {
  question: string; text: string | null; note: string; scope: number; total: number;
  sources: { id: string; type: string; title: string; source: string; url: string; authority: string; state: string; quote: string; reasons: string[] }[];
};

export const KIND: Record<Kind, string> = {
  workitem: "Boards, Work Items",
  pullrequest: "Repos, Pull Requests",
  build: "Pipelines, Builds",
};
export const STAGE = ["Rauschen", "lokal", "fachlich", "Annahme gebrochen"];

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
  state: () => call<State>("/state"),
  connect: (link: string, pat: string) => call<State>("/tools/connect", "POST", { link, pat }),
  sync: () => call<State>("/tools/sync", "POST"),
  disconnect: () => call<State>("/tools", "DELETE"),
  signals: (kind: Kind | null) => call<Signal[]>(`/signals${kind ? `?kind=${kind}` : ""}`),
  triage: () => call<Triaged[]>("/triage"),
  assessments: () => call<Assessment[]>("/assessments"),
  assessment: (id: number) => call<AssessedItem[]>(`/assessment?id=${id}`),
  decide: (d: { signalId: number; action: string; level?: number; rationale: string; by: string }) => call<State>("/decide", "POST", d),
  product: () => call<Product>("/product"),
  saveProduct: (d: { facts: Record<string, boolean>; level: number; rationale: string; by: string }) => call<State>("/product", "POST", d),
  library: () => call<Library>("/library"),
  importLibrary: () => call<State>("/library/import", "POST"),
  graph: () => call<Graph>("/graph"),
  node: (id: string) => call<NodeDetail>(`/node?id=${encodeURIComponent(id)}`),
  ask: (question: string) => call<Answer>("/ask", "POST", { question }),
  addDocument: (title: string, text: string) => call<State>("/documents", "POST", { title, text }),
};

export const when = (iso: string) =>
  new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
