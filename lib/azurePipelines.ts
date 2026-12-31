import type { AzureSettings } from "../types";
import { parseQueueValidationError } from "./pipelineDiagnostics";

export const API_VERSION = "7.1";

export function pipelineAuthHeaders(pat: string): HeadersInit {
  return {
    Authorization: `Basic ${btoa(`:${pat.trim()}`)}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

const authHeaders = pipelineAuthHeaders;

export function projectApiBase(settings: AzureSettings): string {
  return `https://dev.azure.com/${encodeURIComponent(settings.organization)}/${encodeURIComponent(settings.project)}/_apis`;
}

async function getProjectId(settings: AzureSettings): Promise<string> {
  const url = `https://dev.azure.com/${encodeURIComponent(settings.organization)}/_apis/projects/${encodeURIComponent(settings.project)}?api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Azure DevOps project could not be read: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  return data.id as string;
}

export type LinkedPipeline = { id: number; name: string; url?: string };

/**
 * Build definitions already linked to an Azure Repos repository, so the wizard can reuse an
 * existing pipeline instead of creating one when the user points at a repo they already have.
 */
export async function findPipelinesForRepository(
  settings: AzureSettings,
  repositoryId: string,
): Promise<LinkedPipeline[]> {
  const url = `${projectApiBase(settings)}/build/definitions?repositoryId=${encodeURIComponent(
    repositoryId,
  )}&repositoryType=TfsGit&api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Verknüpfte Pipelines konnten nicht gelesen werden: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  return ((data.value ?? []) as any[]).map((definition) => ({
    id: definition.id,
    name: definition.name,
    url: definition._links?.web?.href,
  }));
}

/** Picks an agent pool queue for the new build definition (required by the definitions API). */
async function getDefaultQueueId(settings: AzureSettings): Promise<number> {
  const url = `${projectApiBase(settings)}/distributedtask/queues?api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Azure DevOps agent queues could not be read: ${response.status} ${response.statusText}. ` +
        `The PAT needs "Agent Pools (Read)" scope.`,
    );
  }
  const data = await response.json();
  const queues = (data.value ?? []) as { id: number; name: string }[];
  const hosted = queues.find((queue) =>
    /hosted|azure pipelines/i.test(queue.name),
  );
  const queue = hosted ?? queues[0];
  if (!queue) {
    throw new Error(
      "No agent pool queue is available in this project. Add a Microsoft-hosted or self-hosted pool first.",
    );
  }
  return queue.id;
}

/**
 * Creates or reuses an Azure build definition (YAML pipeline) whose repository is an Azure Repos
 * (TfsGit) repository in the same project. No service connection is required because the pipeline
 * and the repository live in the same Azure DevOps project.
 */
export async function createOrGetAzureReposPipeline(
  settings: AzureSettings,
  repositoryId: string,
  repositoryName: string,
  branch: string,
  yamlPath = "azure-pipelines.yml",
  pipelineYaml?: string,
): Promise<{
  name: string;
  url?: string;
  runId?: number;
  runWarning?: string;
}> {
  const pipelineName = `${repositoryName} - automated tests`;

  const listUrl = `${projectApiBase(settings)}/build/definitions?name=${encodeURIComponent(pipelineName)}&api-version=${API_VERSION}`;
  const existingResponse = await fetch(listUrl, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!existingResponse.ok) {
    throw new Error(
      `Azure Pipelines could not be read: ${existingResponse.status} ${existingResponse.statusText}`,
    );
  }
  const existing = await existingResponse.json();
  const existingPipeline = (existing.value ?? [])[0] as
    | { id: number; name: string; _links?: { web?: { href?: string } } }
    | undefined;
  if (existingPipeline) {
    const groupNotes = pipelineYaml
      ? await ensureVariableGroupsAuthorized(settings, pipelineYaml)
      : [];
    // The commit that just happened may already have fired the CI trigger; wait for that run
    // before queueing one ourselves so the same commit never runs twice.
    const run = await ensureRun(settings, existingPipeline.id, branch, 20000);
    return {
      name: existingPipeline.name,
      url: existingPipeline._links?.web?.href,
      runId: run.id,
      runWarning: combineWarnings(groupNotes, run.warning),
    };
  }

  const projectId = await getProjectId(settings);
  const queueId = await getDefaultQueueId(settings);
  const createUrl = `${projectApiBase(settings)}/build/definitions?api-version=${API_VERSION}`;
  const response = await fetch(createUrl, {
    method: "POST",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify({
      name: pipelineName,
      type: "build",
      quality: "definition",
      project: { id: projectId },
      queue: { id: queueId },
      process: {
        type: 2,
        yamlFilename: yamlPath.replace(/^\/+/, ""),
      },
      repository: {
        id: repositoryId,
        name: repositoryName,
        type: "TfsGit",
        defaultBranch: `refs/heads/${branch}`,
      },
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Azure Pipeline could not be created: ${response.status} ${body}`,
    );
  }
  const pipeline = (await response.json()) as {
    id: number;
    name: string;
    _links?: { web?: { href?: string } };
  };
  // Referenced variable groups must exist and be authorized first, or validation fails with a 400.
  const groupNotes = pipelineYaml
    ? await ensureVariableGroupsAuthorized(settings, pipelineYaml)
    : [];
  // A brand-new definition never starts by itself, and the CI trigger cannot have fired for a
  // commit that predates it — so queue the first run directly instead of waiting for nothing.
  const run = await ensureRun(settings, pipeline.id, branch, 0);
  return {
    name: pipeline.name,
    url: pipeline._links?.web?.href,
    runId: run.id,
    runWarning: combineWarnings(groupNotes, run.warning),
  };
}

/** Newest run of a definition queued after `since`, or undefined when the trigger stayed silent. */
async function findRunSince(
  settings: AzureSettings,
  definitionId: number,
  since: Date,
): Promise<number | undefined> {
  const url =
    `${projectApiBase(settings)}/build/builds?definitions=${definitionId}` +
    `&minTime=${encodeURIComponent(since.toISOString())}&$top=1` +
    `&queryOrder=queueTimeDescending&api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) return undefined;
  const build = ((await response.json()).value ?? [])[0] as
    | { id?: number }
    | undefined;
  return build?.id;
}

/**
 * Guarantees that the pipeline actually has a run for the current state of the repository.
 * `waitForTriggerMs` gives an already-existing definition time to react to the push, so the same
 * commit is never queued twice; afterwards a run is queued explicitly.
 */
async function ensureRun(
  settings: AzureSettings,
  definitionId: number,
  branch: string,
  waitForTriggerMs: number,
): Promise<{ id?: number; warning?: string }> {
  const since = new Date(Date.now() - 3 * 60 * 1000);
  const deadline = Date.now() + waitForTriggerMs;
  while (Date.now() < deadline) {
    const triggered = await findRunSince(settings, definitionId, since);
    if (triggered) return { id: triggered };
    await new Promise((resolve) => setTimeout(resolve, 4000));
  }
  const queued = await queueInitialRun(settings, definitionId, branch);
  if (!queued)
    return {
      warning:
        "Die Pipeline wurde konfiguriert, aber Azure hat keinen Lauf zurückgemeldet. " +
        "Bitte in Azure Pipelines prüfen und ggf. manuell starten.",
    };
  return queued.warning
    ? { warning: queued.warning }
    : { id: queued.id || undefined };
}

/**
 * Queues the first build so a freshly created YAML pipeline isn't empty. Returns a human-readable
 * warning instead of throwing, so a failed first run never discards the already-created pipeline.
 */
async function queueInitialRun(
  settings: AzureSettings,
  definitionId: number,
  branch: string,
): Promise<{ id: number; warning?: string } | undefined> {
  try {
    const response = await fetch(
      `${projectApiBase(settings)}/build/builds?api-version=${API_VERSION}`,
      {
        method: "POST",
        headers: authHeaders(settings.personalAccessToken),
        body: JSON.stringify({
          definition: { id: definitionId },
          sourceBranch: `refs/heads/${branch}`,
        }),
      },
    );
    if (!response.ok) {
      const body = await response.text();
      return {
        id: 0,
        warning:
          `The pipeline was created, but its first run could not be queued automatically ` +
          `(${response.status}). Open it in Azure Pipelines and run it manually. Details: ${body}`,
      };
    }
    const build = (await response.json()) as { id?: number };
    if (!build.id) return undefined;
    return { id: build.id };
  } catch (error: any) {
    return {
      id: 0,
      warning:
        `The pipeline was created, but its first run could not be queued automatically: ` +
        `${String(error?.message ?? error)}`,
    };
  }
}

/** Joins provisioning notes and the run warning into a single message, or undefined when all clear. */
function combineWarnings(
  notes: string[],
  runWarning?: string,
): string | undefined {
  const all = runWarning ? [...notes, runWarning] : notes;
  return all.length ? all.join("\n\n") : undefined;
}

type VariableGroupRef = { name: string; variableNames: string[] };

/** Finds every `- group: <name>` reference in the pipeline YAML, harvesting variable hints from trailing comments. */
function extractVariableGroupRefs(pipelineYaml: string): VariableGroupRef[] {
  const refs = new Map<string, VariableGroupRef>();
  const regex = /^[ \t]*-[ \t]*group:[ \t]*([^\s#\r\n]+)[ \t]*(?:#(.*))?$/gm;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(pipelineYaml)) !== null) {
    const name = match[1];
    const variableNames =
      (match[2] ?? "").match(/\b[A-Z][A-Z0-9_]{2,}\b/g) ?? [];
    if (!refs.has(name)) refs.set(name, { name, variableNames });
  }
  return [...refs.values()];
}

/**
 * Ensures every variable group referenced by the pipeline exists and is authorized for all
 * pipelines in the project, creating missing ones with placeholder values. Best-effort: returns
 * human-readable notes (created groups, failures) instead of throwing so setup never breaks.
 */
async function ensureVariableGroupsAuthorized(
  settings: AzureSettings,
  pipelineYaml: string,
): Promise<string[]> {
  const refs = extractVariableGroupRefs(pipelineYaml);
  if (refs.length === 0) return [];

  let projectId: string;
  try {
    projectId = await getProjectId(settings);
  } catch (error: any) {
    return [
      `Variable groups could not be authorized (project lookup failed): ${String(error?.message ?? error)}`,
    ];
  }

  const notes: string[] = [];
  const created: string[] = [];
  for (const ref of refs) {
    try {
      const { id, wasCreated } = await getOrCreateVariableGroup(
        settings,
        projectId,
        ref,
      );
      if (wasCreated) created.push(ref.name);
      await authorizeVariableGroupForAllPipelines(settings, id);
    } catch (error: any) {
      notes.push(
        `Variable group "${ref.name}" could not be prepared automatically: ${String(error?.message ?? error)}`,
      );
    }
  }
  if (created.length) {
    notes.unshift(
      `Created placeholder variable group(s): ${created.join(", ")}. ` +
        `Replace the placeholder values with real ones in Project Settings > Pipelines > Library before relying on the run.`,
    );
  }
  return notes;
}

/** Returns the id of an existing variable group by name, or creates it (with placeholder values) in the project. */
async function getOrCreateVariableGroup(
  settings: AzureSettings,
  projectId: string,
  ref: VariableGroupRef,
): Promise<{ id: number; wasCreated: boolean }> {
  const findUrl = `${projectApiBase(settings)}/distributedtask/variablegroups?groupName=${encodeURIComponent(ref.name)}&api-version=7.1-preview.2`;
  const findResponse = await fetch(findUrl, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (findResponse.ok) {
    const data = await findResponse.json();
    const existing = (
      (data.value ?? []) as { id: number; name: string }[]
    ).find((group) => group.name === ref.name);
    if (existing?.id) return { id: existing.id, wasCreated: false };
  }

  const names = ref.variableNames.length ? ref.variableNames : ["PLACEHOLDER"];
  const variables: Record<string, { value: string }> = {};
  for (const name of names) variables[name] = { value: "replace-me" };

  const createUrl = `https://dev.azure.com/${encodeURIComponent(settings.organization)}/_apis/distributedtask/variablegroups?api-version=7.1-preview.2`;
  const createResponse = await fetch(createUrl, {
    method: "POST",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify({
      type: "Vsts",
      name: ref.name,
      description: "Auto-created by Tester Agent — replace placeholder values.",
      variables,
      variableGroupProjectReferences: [
        {
          projectReference: { id: projectId, name: settings.project },
          name: ref.name,
          description: "Auto-created by Tester Agent.",
        },
      ],
    }),
  });
  if (!createResponse.ok) {
    const body = await createResponse.text();
    throw new Error(
      `creation failed (${createResponse.status}). The PAT needs "Variable Groups (Read, Create & Manage)". ${body}`,
    );
  }
  const created = (await createResponse.json()) as { id: number };
  return { id: created.id, wasCreated: true };
}

/** Grants all pipelines in the project access to the variable group so YAML validation stops failing. */
async function authorizeVariableGroupForAllPipelines(
  settings: AzureSettings,
  groupId: number,
): Promise<void> {
  const url = `${projectApiBase(settings)}/pipelines/pipelinePermissions/variablegroup/${groupId}?api-version=7.1-preview.1`;
  const response = await fetch(url, {
    method: "PATCH",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify({ allPipelines: { authorized: true } }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`authorization failed (${response.status}). ${body}`);
  }
}

/** A pipeline run's live state, used to show its progress to green in the panel. */
export type PipelineRun = {
  id: number;
  status: string; // "notStarted" | "inProgress" | "completed" | ...
  result?: string; // "succeeded" | "failed" | "canceled" | ...
  url?: string;
};

function toRun(build: {
  id: number;
  status: string;
  result?: string;
  _links?: { web?: { href?: string } };
}): PipelineRun {
  return {
    id: build.id,
    status: build.status,
    result: build.result,
    url: build._links?.web?.href,
  };
}

/** Returns the most recent run of the named pipeline, or null when the pipeline has no runs yet. */
export async function getLatestPipelineRun(
  settings: AzureSettings,
  pipelineName: string,
): Promise<PipelineRun | null> {
  const listUrl = `${projectApiBase(settings)}/build/definitions?name=${encodeURIComponent(pipelineName)}&api-version=${API_VERSION}`;
  const defResponse = await fetch(listUrl, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!defResponse.ok) {
    throw new Error(
      `Azure Pipelines could not be read: ${defResponse.status} ${defResponse.statusText}`,
    );
  }
  const definition = ((await defResponse.json()).value ?? [])[0] as
    | { id: number }
    | undefined;
  if (!definition) return null;

  const runsUrl = `${projectApiBase(settings)}/build/builds?definitions=${definition.id}&$top=1&queryOrder=queueTimeDescending&api-version=${API_VERSION}`;
  const runsResponse = await fetch(runsUrl, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!runsResponse.ok) {
    throw new Error(
      `Azure Pipeline runs could not be read: ${runsResponse.status} ${runsResponse.statusText}`,
    );
  }
  const build = ((await runsResponse.json()).value ?? [])[0];
  return build ? toRun(build) : null;
}

/** Reads a single pipeline run by id, for polling until it completes. */
export async function getPipelineRun(
  settings: AzureSettings,
  buildId: number,
): Promise<PipelineRun> {
  const url = `${projectApiBase(settings)}/build/builds/${buildId}?api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Pipeline run could not be read: ${response.status} ${response.statusText}`,
    );
  }
  return toRun(await response.json());
}

/** Queues one run of an existing pipeline without touching test cases or repository files. */
export async function runExistingPipeline(
  settings: AzureSettings,
  pipelineName: string,
  branch = settings.baseBranch || "main",
): Promise<PipelineRun> {
  const listUrl = `${projectApiBase(settings)}/build/definitions?name=${encodeURIComponent(pipelineName)}&api-version=${API_VERSION}`;
  const definitionResponse = await fetch(listUrl, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!definitionResponse.ok)
    throw new Error(
      `Pipeline konnte nicht gelesen werden: ${definitionResponse.status} ${definitionResponse.statusText}`,
    );
  const definition = ((await definitionResponse.json()).value ?? [])[0] as
    | { id?: number }
    | undefined;
  if (!definition?.id)
    throw new Error(`Pipeline „${pipelineName}“ wurde nicht gefunden.`);

  const response = await fetch(
    `${projectApiBase(settings)}/build/builds?api-version=${API_VERSION}`,
    {
      method: "POST",
      headers: authHeaders(settings.personalAccessToken),
      body: JSON.stringify({
        definition: { id: definition.id },
        sourceBranch: `refs/heads/${branch}`,
      }),
    },
  );
  if (!response.ok) {
    const body = await response.text();
    const validation = parseQueueValidationError(body);
    if (validation.length) {
      // A queue-time rejection is a YAML defect, often in a referenced template, not a run failure.
      throw new Error(
        `Pipeline-Run wurde abgelehnt (YAML-Validierung). ${validation
          .map((issue) =>
            issue.file
              ? `${issue.file}${issue.line ? `, Zeile ${issue.line}` : ""}: ${issue.message}`
              : issue.message,
          )
          .join(" | ")}`,
      );
    }
    throw new Error(
      `Pipeline-Run konnte nicht gestartet werden: ${response.status} ${body}`,
    );
  }
  return toRun(await response.json());
}

export type PipelineFailureReport = {
  buildId: number;
  issues: string[];
  failedStages: string[];
  webUrl?: string;
};

/** Facts collected before an LLM is asked to repair a failed run. */
export type PipelineRepairContext = PipelineFailureReport & {
  pipelineName: string;
  repositoryId?: string;
  repositoryName?: string;
  sourceVersion?: string;
  sourceBranch?: string;
  yamlPath?: string;
  /** Content of the configured YAML at the failed commit, prefetched to save agent round trips. */
  yamlContent?: string;
  /** All repository paths at the failed commit, so the agent never has to list folders. */
  repositoryFiles?: string[];
};

/** Reads Azure's timeline so a failed run can be explained instead of only marked red. */
export async function analyzePipelineFailure(
  settings: AzureSettings,
  buildId: number,
): Promise<PipelineFailureReport> {
  const url = `${projectApiBase(settings)}/build/builds/${buildId}/timeline?api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Pipeline-Fehlerdetails konnten nicht gelesen werden: ${response.status} ${response.statusText}`,
    );
  }
  const records = ((await response.json()).records ?? []) as Array<{
    name?: string;
    result?: string;
    state?: string;
    issues?: Array<{ message?: string }>;
  }>;
  const issues = records
    .flatMap((record) => record.issues ?? [])
    .map((issue) => issue.message?.trim())
    .filter((message): message is string => Boolean(message))
    .filter((message, index, all) => all.indexOf(message) === index)
    .slice(0, 8);
  const failedStages = records
    .filter((record) => record.result === "failed")
    .map((record) => record.name?.trim())
    .filter((name): name is string => Boolean(name))
    .slice(0, 8);
  return { buildId, issues, failedStages };
}

/** Checks that a repository reference is still resolvable, so repair never reads a dead id. */
async function resolveReadableRepository(
  settings: AzureSettings,
  repository: { id?: string; name?: string } | undefined,
): Promise<{ id: string; name?: string } | undefined> {
  if (!repository?.id) return undefined;
  const response = await fetch(
    `${projectApiBase(settings)}/git/repositories/${encodeURIComponent(repository.id)}?api-version=${API_VERSION}`,
    { headers: authHeaders(settings.personalAccessToken) },
  );
  if (!response.ok) return undefined;
  const data = (await response.json()) as { id?: string; name?: string };
  return { id: data.id ?? repository.id, name: data.name ?? repository.name };
}

/** Reads one repository file at the failed commit; failures stay silent because it is a hint. */
async function readRepositoryFile(
  settings: AzureSettings,
  repositoryId: string | undefined,
  path: string | undefined,
  commit: string | undefined,
): Promise<string | undefined> {
  if (!repositoryId || !path) return undefined;
  const version = commit
    ? `&versionDescriptor.version=${encodeURIComponent(commit)}&versionDescriptor.versionType=commit`
    : "";
  const url = `${projectApiBase(settings)}/git/repositories/${encodeURIComponent(repositoryId)}/items?path=${encodeURIComponent(
    path.startsWith("/") ? path : `/${path}`,
  )}&includeContent=true${version}&api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) return undefined;
  const data = (await response.json()) as { content?: string };
  return data.content;
}

/** Lists every file at the failed commit so the agent can skip folder-by-folder discovery. */
async function listRepositoryPaths(
  settings: AzureSettings,
  repositoryId: string | undefined,
  commit: string | undefined,
): Promise<string[] | undefined> {
  if (!repositoryId) return undefined;
  const version = commit
    ? `&versionDescriptor.version=${encodeURIComponent(commit)}&versionDescriptor.versionType=commit`
    : "";
  const url = `${projectApiBase(settings)}/git/repositories/${encodeURIComponent(repositoryId)}/items?scopePath=/&recursionLevel=Full${version}&api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) return undefined;
  const values = ((await response.json()).value ?? []) as Array<{
    path?: string;
    isFolder?: boolean;
  }>;
  return values
    .filter((item) => !item.isFolder && item.path)
    .map((item) => item.path as string)
    .slice(0, 300);
}

/**
 * Resolves the failed run's exact repository revision and configured YAML file. Repair must use
 * this rather than assuming a root-level azure-pipelines.yml: templates may place it in build/.
 */
export async function getPipelineRepairContext(
  settings: AzureSettings,
  buildId: number,
): Promise<PipelineRepairContext> {
  const [failure, buildResponse] = await Promise.all([
    analyzePipelineFailure(settings, buildId),
    fetch(
      `${projectApiBase(settings)}/build/builds/${buildId}?api-version=${API_VERSION}`,
      { headers: authHeaders(settings.personalAccessToken) },
    ),
  ]);
  if (!buildResponse.ok)
    throw new Error(
      `Pipeline-Lauf konnte nicht gelesen werden: ${buildResponse.status} ${buildResponse.statusText}`,
    );
  const build = (await buildResponse.json()) as {
    definition?: { id?: number; name?: string };
    repository?: { id?: string; name?: string };
    sourceVersion?: string;
    sourceBranch?: string;
    _links?: { web?: { href?: string } };
  };
  const definitionId = build.definition?.id;
  let yamlPath: string | undefined;
  let definitionRepository: { id?: string; name?: string } | undefined;
  if (definitionId) {
    const definitionResponse = await fetch(
      `${projectApiBase(settings)}/build/definitions/${definitionId}?api-version=${API_VERSION}`,
      { headers: authHeaders(settings.personalAccessToken) },
    );
    if (definitionResponse.ok) {
      const definition = (await definitionResponse.json()) as {
        process?: { yamlFilename?: string };
        repository?: { id?: string; name?: string };
      };
      yamlPath = definition.process?.yamlFilename;
      definitionRepository = definition.repository;
    }
  }
  // The run carries the repository id it was queued with; after a repo move/recreate that id is
  // gone and every file read 404s. Only hand out an id the Git API still resolves.
  const repository =
    (await resolveReadableRepository(settings, build.repository)) ??
    (await resolveReadableRepository(settings, definitionRepository)) ??
    definitionRepository ??
    build.repository;

  const [yamlContent, repositoryFiles] = await Promise.all([
    readRepositoryFile(settings, repository?.id, yamlPath, build.sourceVersion),
    listRepositoryPaths(settings, repository?.id, build.sourceVersion),
  ]);

  return {
    ...failure,
    pipelineName: build.definition?.name ?? "Pipeline",
    repositoryId: repository?.id,
    repositoryName: repository?.name,
    sourceVersion: build.sourceVersion,
    sourceBranch: build.sourceBranch,
    yamlPath,
    yamlContent,
    repositoryFiles,
    webUrl: build._links?.web?.href,
  };
}

export type PipelineSummary = {
  id: number;
  name: string;
  url?: string;
};

/** Lists all build definitions (pipelines) in the configured project. */
export async function listPipelines(
  settings: AzureSettings,
): Promise<PipelineSummary[]> {
  const url = `${projectApiBase(settings)}/build/definitions?api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Azure Pipelines could not be read: ${response.status} ${response.statusText}`,
    );
  }
  const values = ((await response.json()).value ?? []) as {
    id: number;
    name: string;
    _links?: { web?: { href?: string } };
  }[];
  return values.map((definition) => ({
    id: definition.id,
    name: definition.name,
    url: definition._links?.web?.href,
  }));
}

export type ResolvedPipeline = {
  name: string;
  definitionId: number;
  repositoryName?: string;
};

/**
 * Resolves the pipeline that really belongs to the configured repository. Without this the console
 * happily runs a stale `settings.pipelineName` from a previous project and reports its green
 * result, even though the current repository was never built.
 */
export async function resolvePipelineForRepository(
  settings: AzureSettings,
  preferredName?: string,
): Promise<ResolvedPipeline> {
  const repository = settings.repositoryName?.trim();
  const url = `${projectApiBase(settings)}/build/definitions?includeAllProperties=true&api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok)
    throw new Error(
      `Azure Pipelines could not be read: ${response.status} ${response.statusText}`,
    );
  const definitions = ((await response.json()).value ?? []) as {
    id: number;
    name: string;
    repository?: { name?: string };
  }[];

  const named = preferredName
    ? definitions.find((d) => d.name === preferredName)
    : undefined;
  if (named && (!repository || named.repository?.name === repository))
    return {
      name: named.name,
      definitionId: named.id,
      repositoryName: named.repository?.name,
    };

  const byRepository = repository
    ? definitions.filter((d) => d.repository?.name === repository)
    : [];
  if (byRepository.length > 0) {
    const match = byRepository[0];
    return {
      name: match.name,
      definitionId: match.id,
      repositoryName: match.repository?.name,
    };
  }

  if (preferredName && named)
    throw new Error(
      `Die hinterlegte Pipeline „${preferredName}“ baut das Repository „${named.repository?.name ?? "?"}“, ` +
        `konfiguriert ist aber „${repository}“. Für „${repository}“ existiert noch keine Pipeline – ` +
        `lege sie über „Code & CI“ an, statt einen fremden Lauf grün zu melden.`,
    );
  throw new Error(
    repository
      ? `Für das Repository „${repository}“ existiert keine Pipeline in „${settings.project}“. Lege sie über „Code & CI“ an.`
      : `Es ist kein Repository in den Projekt-Settings hinterlegt.`,
  );
}

export type AgentQueue = {
  id: number;
  name: string;
};
/** Lists the agent pool queues available to the configured project. */
export async function listAgentQueues(
  settings: AzureSettings,
): Promise<AgentQueue[]> {
  const url = `${projectApiBase(settings)}/distributedtask/queues?api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Azure DevOps agent queues could not be read: ${response.status} ${response.statusText}. ` +
        `The PAT needs "Agent Pools (Read)" scope.`,
    );
  }
  const values = ((await response.json()).value ?? []) as {
    id: number;
    name: string;
  }[];
  return values.map((queue) => ({ id: queue.id, name: queue.name }));
}
