import type { AzureSettings } from "../types";

const API_VERSION = "7.1";

function authHeaders(pat: string): HeadersInit {
  return {
    Authorization: `Basic ${btoa(`:${pat.trim()}`)}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

function orgApiBase(settings: AzureSettings): string {
  return `https://dev.azure.com/${encodeURIComponent(settings.organization)}/_apis`;
}

function projectApiBase(settings: AzureSettings): string {
  return `https://dev.azure.com/${encodeURIComponent(settings.organization)}/${encodeURIComponent(settings.project)}/_apis`;
}

type AgentPool = { id: number; name: string };

export type AgentPoolResult = AgentPool & {
  /** True when the pool is usable by this project's pipelines (a project queue exists). */
  linkedToProject: boolean;
};

export type AgentStatus = {
  name: string;
  status: "online" | "offline" | "unknown";
  id?: number;
};

/** Reads one agent's current status in a pool without registering or changing it. */
export async function getAgentStatus(
  settings: AzureSettings,
  poolName: string,
  agentName: string,
): Promise<AgentStatus> {
  const poolUrl = `${orgApiBase(settings)}/distributedtask/pools?poolName=${encodeURIComponent(poolName)}&api-version=${API_VERSION}`;
  const poolResponse = await fetch(poolUrl, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!poolResponse.ok)
    throw new Error(
      `Agent pool konnte nicht gelesen werden: ${poolResponse.status}`,
    );
  const pool = ((await poolResponse.json()).value ?? [])[0] as
    | { id?: number }
    | undefined;
  if (!pool?.id) return { name: agentName, status: "unknown" };
  const agentsResponse = await fetch(
    `${orgApiBase(settings)}/distributedtask/pools/${pool.id}/agents?api-version=${API_VERSION}`,
    { headers: authHeaders(settings.personalAccessToken) },
  );
  if (!agentsResponse.ok)
    throw new Error(
      `Agent-Status konnte nicht gelesen werden: ${agentsResponse.status}`,
    );
  const agent = ((await agentsResponse.json()).value ?? []).find(
    (entry: { name?: string; status?: string }) =>
      agentName ? entry.name === agentName : entry.status === "online",
  ) as { id?: number; name?: string; status?: string } | undefined;
  return {
    name: agent?.name ?? agentName,
    id: agent?.id,
    status:
      agent?.status === "online" ? "online" : agent ? "offline" : "unknown",
  };
}

/**
 * Creates the agent pool via the project-scoped queues endpoint (if missing), which is the
 * REST equivalent of the "Add agent pool" action in Project Settings. This only needs project
 * pool administration rights, unlike the org-level pools endpoint which needs org "Manage".
 */
export async function createOrGetAgentPool(
  settings: AzureSettings,
  poolName: string,
): Promise<AgentPoolResult> {
  const name = poolName.trim() || "Default";

  // An existing org-level pool (e.g. created via the UI) may not be linked to this project yet,
  // so look it up at org scope first and just reuse it — no creation needed.
  const orgPool = await findOrgPoolByName(settings, name);
  if (orgPool) {
    const linkedToProject = await tryEnsureProjectQueue(
      settings,
      name,
      orgPool.id,
    );
    return { ...orgPool, linkedToProject };
  }

  // Look for an existing project queue with this name.
  const listUrl = `${projectApiBase(settings)}/distributedtask/queues?queueName=${encodeURIComponent(name)}&api-version=${API_VERSION}`;
  const listResponse = await fetch(listUrl, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (listResponse.ok) {
    const data = await listResponse.json();
    const queue = (data.value ?? [])[0] as
      | { id: number; pool?: { id: number } }
      | undefined;
    if (queue?.pool?.id)
      return { id: queue.pool.id, name, linkedToProject: true };
  }

  // Create pool + queue together at project scope (same as the Project Settings UI).
  const createResponse = await fetch(
    `${projectApiBase(settings)}/distributedtask/queues?authorizePipelines=true&api-version=${API_VERSION}`,
    {
      method: "POST",
      headers: authHeaders(settings.personalAccessToken),
      body: JSON.stringify({ name }),
    },
  );
  if (createResponse.status === 403) {
    const available = await listAllPoolNames(settings);
    throw new Error(
      `Azure denied creating the agent pool "${name}" (needs "Create" on agent pools). ` +
        `Most often the Azure PAT is missing the "Agent Pools (Read & manage)" scope — recreate the ` +
        `token with that scope. Otherwise create the pool once in Project Settings > Agent pools > ` +
        `Add agent pool, then just enter its name here. Existing pools you can pick` +
        (available ? `: ${available}.` : `.`),
    );
  }
  if (!createResponse.ok) {
    const body = await createResponse.text();
    throw new Error(
      `Agent pool "${name}" could not be created: ${createResponse.status} ${body}`,
    );
  }
  const created = (await createResponse.json()) as {
    id: number;
    pool?: { id: number };
  };
  return { id: created.pool?.id ?? created.id, name, linkedToProject: true };
}

/** Finds an org-level agent pool by exact name (read-only). */
async function findOrgPoolByName(
  settings: AzureSettings,
  name: string,
): Promise<AgentPool | undefined> {
  const url = `${orgApiBase(settings)}/distributedtask/pools?poolName=${encodeURIComponent(name)}&api-version=${API_VERSION}`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) return undefined;
  const data = await response.json();
  const pool = (data.value ?? [])[0] as AgentPool | undefined;
  return pool?.id ? { id: pool.id, name: pool.name } : undefined;
}

/** Links the pool to the project as a queue so pipelines can target it. Returns true if usable. */
async function tryEnsureProjectQueue(
  settings: AzureSettings,
  name: string,
  poolId: number,
): Promise<boolean> {
  try {
    const listUrl = `${projectApiBase(settings)}/distributedtask/queues?queueName=${encodeURIComponent(name)}&api-version=${API_VERSION}`;
    const response = await fetch(listUrl, {
      headers: authHeaders(settings.personalAccessToken),
    });
    if (response.ok) {
      const data = await response.json();
      if ((data.value ?? []).length > 0) return true;
    }
    const created = await fetch(
      `${projectApiBase(settings)}/distributedtask/queues?authorizePipelines=true&api-version=${API_VERSION}`,
      {
        method: "POST",
        headers: authHeaders(settings.personalAccessToken),
        body: JSON.stringify({ name, pool: { id: poolId } }),
      },
    );
    return created.ok;
  } catch {
    // Ignored: the pool still exists; only the project link is missing.
    return false;
  }
}

/** Returns a comma-separated list of pool names the PAT can see, for error guidance. */
async function listAllPoolNames(settings: AzureSettings): Promise<string> {
  try {
    const response = await fetch(
      `${orgApiBase(settings)}/distributedtask/pools?api-version=${API_VERSION}`,
      { headers: authHeaders(settings.personalAccessToken) },
    );
    if (!response.ok) return "";
    const data = await response.json();
    return (data.value ?? [])
      .map((pool: AgentPool) => pool.name)
      .filter(Boolean)
      .join(", ");
  } catch {
    return "";
  }
}

// ---------------------------------------------------------------------------------------------
// Diagnosis & self-repair
//
// A pipeline that targets a self-hosted pool stays queued forever when the agent was deleted,
// disabled or never came back online. The functions below turn that silent wait into an explicit
// analysis: every precondition is checked separately, each problem knows how it can be fixed
// (REST call / script on the machine / manual portal action), and `repairAgentSetup` applies the
// REST-fixable ones.
// ---------------------------------------------------------------------------------------------

/** How a single problem can be resolved. */
export type AgentFindingFix = "rest" | "script" | "manual";

export type AgentFinding = {
  id: string;
  severity: "error" | "warning";
  title: string;
  detail: string;
  fix: AgentFindingFix;
};

export type AgentRegistration = {
  id: number;
  name: string;
  status: "online" | "offline";
  enabled: boolean;
  version?: string;
};

export type AgentDiagnosis = {
  poolName: string;
  poolId?: number;
  queueId?: number;
  linkedToProject: boolean;
  /** undefined when the authorization state could not be read with this PAT. */
  authorizedForAllPipelines?: boolean;
  agents: AgentRegistration[];
  /** True only when a pipeline targeting this pool can actually start right now. */
  ready: boolean;
  findings: AgentFinding[];
  summary: string;
  /** True when at least one finding can be fixed by `repairAgentSetup`. */
  repairable: boolean;
  /** True when the fix has to happen on the agent machine (run the setup script). */
  needsScript: boolean;
};

/** Reads every agent registered in a pool. */
export async function listPoolAgents(
  settings: AzureSettings,
  poolId: number,
): Promise<AgentRegistration[]> {
  const response = await fetch(
    `${orgApiBase(settings)}/distributedtask/pools/${poolId}/agents?api-version=${API_VERSION}`,
    { headers: authHeaders(settings.personalAccessToken) },
  );
  if (!response.ok)
    throw new Error(
      `Agenten des Pools konnten nicht gelesen werden: ${response.status}`,
    );
  const data = await response.json();
  return ((data.value ?? []) as any[]).map((agent) => ({
    id: Number(agent.id),
    name: String(agent.name ?? ""),
    status: agent.status === "online" ? "online" : "offline",
    enabled: agent.enabled !== false,
    version: agent.version,
  }));
}

/** Re-enables an agent that was disabled in the pool (a pure REST fix). */
export async function setAgentEnabled(
  settings: AzureSettings,
  poolId: number,
  agentId: number,
  enabled: boolean,
): Promise<void> {
  const response = await fetch(
    `${orgApiBase(settings)}/distributedtask/pools/${poolId}/agents/${agentId}?api-version=${API_VERSION}`,
    {
      method: "PATCH",
      headers: authHeaders(settings.personalAccessToken),
      body: JSON.stringify({ id: agentId, enabled }),
    },
  );
  if (!response.ok)
    throw new Error(
      `Agent konnte nicht ${enabled ? "aktiviert" : "deaktiviert"} werden: ${response.status} ${await response.text()}`,
    );
}

function pipelinePermissionsUrl(
  settings: AzureSettings,
  queueId: number,
): string {
  return (
    `https://dev.azure.com/${encodeURIComponent(settings.organization)}/` +
    `${encodeURIComponent(settings.project)}/_apis/pipelines/pipelinePermissions/queue/${queueId}` +
    `?api-version=7.1-preview.1`
  );
}

/** Reads whether all pipelines may use the queue; undefined when the PAT cannot see it. */
async function readQueueAuthorization(
  settings: AzureSettings,
  queueId: number,
): Promise<boolean | undefined> {
  try {
    const response = await fetch(pipelinePermissionsUrl(settings, queueId), {
      headers: authHeaders(settings.personalAccessToken),
    });
    if (!response.ok) return undefined;
    const data = await response.json();
    return data?.allPipelines?.authorized === true;
  } catch {
    return undefined;
  }
}

/** Grants "all pipelines" access to the queue — the REST twin of the portal checkbox. */
export async function authorizeQueueForAllPipelines(
  settings: AzureSettings,
  queueId: number,
): Promise<void> {
  const response = await fetch(pipelinePermissionsUrl(settings, queueId), {
    method: "PATCH",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify({ allPipelines: { authorized: true } }),
  });
  if (!response.ok)
    throw new Error(
      `Pool-Freigabe für Pipelines fehlgeschlagen: ${response.status} ${await response.text()}`,
    );
}

/** Finds the project queue that exposes a pool to this project's pipelines. */
async function findProjectQueue(
  settings: AzureSettings,
  name: string,
): Promise<{ id: number; poolId?: number } | undefined> {
  try {
    const response = await fetch(
      `${projectApiBase(settings)}/distributedtask/queues?queueName=${encodeURIComponent(name)}&api-version=${API_VERSION}`,
      { headers: authHeaders(settings.personalAccessToken) },
    );
    if (!response.ok) return undefined;
    const data = await response.json();
    const queue = (data.value ?? [])[0] as
      | { id: number; pool?: { id: number } }
      | undefined;
    return queue?.id ? { id: queue.id, poolId: queue.pool?.id } : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Checks every precondition a self-hosted run depends on and reports what exactly is broken.
 * Never throws for "not configured" cases — those are returned as findings so the UI and the
 * agent can reason about them instead of showing a raw HTTP error.
 */
export async function diagnoseAgentSetup(
  settings: AzureSettings,
  poolName: string,
  agentName?: string,
): Promise<AgentDiagnosis> {
  const name = (poolName || "").trim() || "Default";
  const findings: AgentFinding[] = [];
  const base = {
    poolName: name,
    linkedToProject: false,
    agents: [] as AgentRegistration[],
  };
  const finish = (partial: Partial<AgentDiagnosis>): AgentDiagnosis => {
    const merged = { ...base, ...partial, findings } as AgentDiagnosis;
    merged.ready = findings.every((f) => f.severity !== "error");
    merged.repairable = findings.some((f) => f.fix === "rest");
    merged.needsScript = findings.some((f) => f.fix === "script");
    merged.summary = merged.ready
      ? `Agent-Pool „${name}“ ist einsatzbereit${
          merged.agents.some((a) => a.status === "online")
            ? ` (${merged.agents.filter((a) => a.status === "online").length} Agent(en) online)`
            : ""
        }.`
      : findings
          .filter((f) => f.severity === "error")
          .map((f) => f.title)
          .join(" · ");
    return merged;
  };

  if (!settings.personalAccessToken?.trim()) {
    findings.push({
      id: "pat-missing",
      severity: "error",
      title: "Kein Azure-PAT hinterlegt",
      detail:
        "Ohne Personal Access Token kann weder der Pool gelesen noch ein Agent registriert werden. Token in den Einstellungen speichern (Scope: Agent Pools – Read & manage).",
      fix: "manual",
    });
    return finish({});
  }

  // 1. Does the pool exist at organisation level?
  const poolUrl = `${orgApiBase(settings)}/distributedtask/pools?poolName=${encodeURIComponent(name)}&api-version=${API_VERSION}`;
  let poolResponse: Response;
  try {
    poolResponse = await fetch(poolUrl, {
      headers: authHeaders(settings.personalAccessToken),
    });
  } catch (error: any) {
    findings.push({
      id: "network",
      severity: "error",
      title: "Azure DevOps nicht erreichbar",
      detail: String(error?.message ?? error),
      fix: "manual",
    });
    return finish({});
  }
  if (poolResponse.status === 401 || poolResponse.status === 403) {
    findings.push({
      id: "pat-scope",
      severity: "error",
      title: "PAT darf Agent-Pools nicht lesen",
      detail:
        `Azure antwortet mit ${poolResponse.status}. Der Token braucht den Scope ` +
        `„Agent Pools (Read & manage)“ und muss zur Organisation „${settings.organization}“ gehören.`,
      fix: "manual",
    });
    return finish({});
  }
  if (!poolResponse.ok) {
    findings.push({
      id: "pool-read",
      severity: "error",
      title: "Agent-Pool konnte nicht gelesen werden",
      detail: `HTTP ${poolResponse.status}: ${(await poolResponse.text()).slice(0, 300)}`,
      fix: "manual",
    });
    return finish({});
  }
  const pool = ((await poolResponse.json()).value ?? [])[0] as
    | AgentPool
    | undefined;
  if (!pool?.id) {
    findings.push({
      id: "pool-missing",
      severity: "error",
      title: `Agent-Pool „${name}“ existiert nicht`,
      detail:
        "Der Pool wird beim Reparieren über die Projekt-Queues-API neu angelegt (gleicher Weg wie Project Settings > Agent pools > Add agent pool).",
      fix: "rest",
    });
    return finish({});
  }
  const poolId = pool.id;

  // 2. Is the pool linked to this project and usable by its pipelines?
  const queue = await findProjectQueue(settings, name);
  const linkedToProject = Boolean(queue?.id);
  if (!linkedToProject) {
    findings.push({
      id: "pool-not-linked",
      severity: "error",
      title: `Pool „${name}“ ist nicht mit dem Projekt verbunden`,
      detail: `Der Pool existiert in der Organisation, aber „${settings.project}“ hat keine Queue darauf – Pipelines können ihn nicht ansprechen.`,
      fix: "rest",
    });
  }
  let authorized: boolean | undefined;
  if (queue?.id) {
    authorized = await readQueueAuthorization(settings, queue.id);
    if (authorized === false) {
      findings.push({
        id: "queue-not-authorized",
        severity: "error",
        title: "Pool ist nicht für alle Pipelines freigegeben",
        detail:
          "Ein Lauf würde auf eine manuelle Berechtigung warten („needs permission to use this resource“). Die Reparatur setzt „Grant access permission to all pipelines“.",
        fix: "rest",
      });
    }
  }

  // 3. Which agents are registered, and can one of them take a job?
  let agents: AgentRegistration[] = [];
  try {
    agents = await listPoolAgents(settings, poolId);
  } catch (error: any) {
    findings.push({
      id: "agents-read",
      severity: "error",
      title: "Agenten des Pools konnten nicht gelesen werden",
      detail: String(error?.message ?? error),
      fix: "manual",
    });
    return finish({ poolId, queueId: queue?.id, linkedToProject });
  }

  const wanted = agentName?.trim();
  const relevant = wanted
    ? agents.filter((a) => a.name.toLowerCase() === wanted.toLowerCase())
    : agents;

  if (agents.length === 0) {
    findings.push({
      id: "agent-missing",
      severity: "error",
      title: `Im Pool „${name}“ ist kein Agent registriert`,
      detail:
        "Der Agent wurde gelöscht oder nie registriert. Das Setup-Script auf der Zielmaschine ausführen – es erkennt eine verwaiste lokale Installation, entfernt sie und registriert den Agent neu.",
      fix: "script",
    });
  } else if (wanted && relevant.length === 0) {
    findings.push({
      id: "agent-name-missing",
      severity: "error",
      title: `Agent „${wanted}“ ist nicht im Pool „${name}“`,
      detail: `Registriert sind: ${agents.map((a) => `${a.name} (${a.status})`).join(", ")}. Script auf der Zielmaschine ausführen, um „${wanted}“ neu zu registrieren.`,
      fix: "script",
    });
  } else {
    const usable = relevant.filter((a) => a.enabled && a.status === "online");
    const disabled = relevant.filter((a) => !a.enabled);
    const offline = relevant.filter((a) => a.enabled && a.status !== "online");
    if (usable.length === 0 && disabled.length > 0) {
      findings.push({
        id: "agent-disabled",
        severity: "error",
        title: `Agent ist deaktiviert: ${disabled.map((a) => a.name).join(", ")}`,
        detail:
          "Ein deaktivierter Agent nimmt keine Jobs an. Die Reparatur aktiviert ihn per REST wieder.",
        fix: "rest",
      });
    }
    if (usable.length === 0 && offline.length > 0) {
      findings.push({
        id: "agent-offline",
        severity: "error",
        title: `Agent ist offline: ${offline.map((a) => a.name).join(", ")}`,
        detail:
          "Die Registrierung existiert, aber der Agent-Dienst läuft auf der Maschine nicht. Script dort ausführen – es startet den Dienst bzw. registriert neu, falls die lokale Konfiguration verwaist ist.",
        fix: "script",
      });
    }
    if (usable.length > 0 && offline.length + disabled.length > 0) {
      findings.push({
        id: "agent-partially-down",
        severity: "warning",
        title: "Nicht alle Agenten im Pool sind einsatzbereit",
        detail: relevant
          .map(
            (a) =>
              `${a.name}: ${a.status}${a.enabled ? "" : ", deaktiviert"}${a.version ? `, v${a.version}` : ""}`,
          )
          .join(" · "),
        fix: "script",
      });
    }
  }

  return finish({
    poolId,
    queueId: queue?.id,
    linkedToProject,
    authorizedForAllPipelines: authorized,
    agents,
  });
}

export type AgentRepairResult = {
  /** Human-readable list of the fixes that were actually carried out. */
  applied: string[];
  /** Fixes that were attempted but failed, with Azure's reason. */
  failed: string[];
  /** Re-run of the diagnosis after repairing. */
  diagnosis: AgentDiagnosis;
};

/** Applies every REST-fixable finding, then re-diagnoses so the caller sees the real end state. */
export async function repairAgentSetup(
  settings: AzureSettings,
  poolName: string,
  agentName?: string,
): Promise<AgentRepairResult> {
  const applied: string[] = [];
  const failed: string[] = [];
  const before = await diagnoseAgentSetup(settings, poolName, agentName);
  const name = before.poolName;

  for (const finding of before.findings.filter((f) => f.fix === "rest")) {
    try {
      if (finding.id === "pool-missing" || finding.id === "pool-not-linked") {
        const pool = await createOrGetAgentPool(settings, name);
        applied.push(
          pool.linkedToProject
            ? `Pool „${name}“ angelegt/mit dem Projekt verbunden.`
            : `Pool „${name}“ gefunden, Projekt-Verknüpfung blieb aus.`,
        );
      } else if (finding.id === "queue-not-authorized" && before.queueId) {
        await authorizeQueueForAllPipelines(settings, before.queueId);
        applied.push(`Pool „${name}“ für alle Pipelines freigegeben.`);
      } else if (finding.id === "agent-disabled" && before.poolId) {
        for (const agent of before.agents.filter((a) => !a.enabled)) {
          await setAgentEnabled(settings, before.poolId, agent.id, true);
          applied.push(`Agent „${agent.name}“ wieder aktiviert.`);
        }
      }
    } catch (error: any) {
      failed.push(`${finding.title}: ${String(error?.message ?? error)}`);
    }
  }

  const diagnosis = await diagnoseAgentSetup(settings, poolName, agentName);
  return { applied, failed, diagnosis };
}

export type EnsureAgentOptions = {
  agentName?: string;
  /** How long to wait for an agent to report online after repairing. */
  waitMs?: number;
  /** Set false to only analyse without changing anything. */
  autoRepair?: boolean;
  onProgress?: (message: string) => void;
};

/**
 * The gate every self-hosted pipeline start should pass: analyse, fix what REST can fix, then
 * wait for an agent to report online. Returns the final diagnosis — `ready` tells the caller
 * whether queueing a run makes sense at all.
 */
export async function ensureAgentReady(
  settings: AzureSettings,
  poolName: string,
  options: EnsureAgentOptions = {},
): Promise<AgentDiagnosis> {
  const { agentName, waitMs = 0, autoRepair = true, onProgress } = options;
  onProgress?.(`Agent-Pool „${poolName || "Default"}“ wird geprüft…`);
  let diagnosis = await diagnoseAgentSetup(settings, poolName, agentName);

  if (!diagnosis.ready && autoRepair && diagnosis.repairable) {
    onProgress?.("Behebbare Probleme werden über die REST-API repariert…");
    const repair = await repairAgentSetup(settings, poolName, agentName);
    repair.applied.forEach((line) => onProgress?.(line));
    repair.failed.forEach((line) => onProgress?.(`Nicht behebbar: ${line}`));
    diagnosis = repair.diagnosis;
  }

  if (!diagnosis.ready && waitMs > 0 && diagnosis.poolId) {
    onProgress?.("Warte darauf, dass der Agent online geht…");
    const deadline = Date.now() + waitMs;
    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      diagnosis = await diagnoseAgentSetup(settings, poolName, agentName);
      if (diagnosis.ready) break;
    }
  }

  onProgress?.(diagnosis.summary);
  return diagnosis;
}

/** One compact text block the chat agent and the logs can show for a diagnosis. */
export function describeAgentDiagnosis(diagnosis: AgentDiagnosis): string {
  const lines = [
    `Pool: ${diagnosis.poolName}${diagnosis.poolId ? ` (id ${diagnosis.poolId})` : " – nicht vorhanden"}`,
    `Projekt-Queue: ${diagnosis.linkedToProject ? "verbunden" : "fehlt"}`,
    `Freigabe für alle Pipelines: ${
      diagnosis.authorizedForAllPipelines === undefined
        ? "unbekannt"
        : diagnosis.authorizedForAllPipelines
          ? "ja"
          : "nein"
    }`,
    `Agenten: ${
      diagnosis.agents.length
        ? diagnosis.agents
            .map(
              (a) =>
                `${a.name} – ${a.status}${a.enabled ? "" : " (deaktiviert)"}`,
            )
            .join(", ")
        : "keine"
    }`,
  ];
  for (const finding of diagnosis.findings) {
    lines.push(
      `${finding.severity === "error" ? "✖" : "⚠"} ${finding.title} → ${finding.detail}`,
    );
  }
  lines.push(
    diagnosis.ready
      ? "Ergebnis: Pipeline kann starten."
      : "Ergebnis: Pipeline würde in der Warteschlange hängen bleiben.",
  );
  return lines.join("\n");
}

/**
 * Builds a one-shot Windows PowerShell script that registers a self-hosted agent, waits for it
 * to come online, then queues the pipeline and polls until it finishes — so the user runs a
 * single script and ends up watching the run go green. When `pipeline` is omitted it only sets
 * up the agent. Written defensively: every step fails loudly with an actionable message.
 */
export function buildWindowsAgentScript(
  settings: AzureSettings,
  poolName: string,
  pipeline?: { name: string; branch: string },
): string {
  const orgUrl = `https://dev.azure.com/${settings.organization}`;
  const pool = poolName.trim() || "Default";
  const pat = settings.personalAccessToken.trim();
  const project = settings.project;
  const pipelineName = pipeline?.name ?? "";
  const branch = pipeline?.branch ?? "main";
  const runPipeline = pipeline ? "$true" : "$false";

  return `# PowerShell script for Windows only. Do not run this file in Bash/Linux.
# One-shot self-hosted agent + pipeline runner.
# Run on the machine that should execute the tests:
#   As Administrator -> the agent installs as an always-on Windows service (recommended).
#   Without admin    -> the agent runs in the background for this login session.
#
# If the window closes instantly, start it from an open console so nothing is lost:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\\setup-local-agent.ps1
$ErrorActionPreference = "Stop"
# PowerShell 7.3+ otherwise turns harmless native stderr output (config.cmd progress, sc.exe)
# into terminating errors, which would kill the script mid-registration.
if (Test-Path variable:PSNativeCommandUseErrorActionPreference) { $PSNativeCommandUseErrorActionPreference = $false }
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$org         = "${orgUrl}"
$project     = "${project}"
$pool        = "${pool}"
$pat         = "${pat}"
$pipeline    = "${pipelineName}"
$branch      = "${branch}"
$runPipeline = ${runPipeline}
$apiVersion  = "${API_VERSION}"
$logPath     = Join-Path $env:TEMP "tester-agent-setup.log"

# Everything is mirrored into a log file, so the output survives even if the window disappears.
try { Start-Transcript -Path $logPath -Force | Out-Null } catch {}
# A .ps1 downloaded through the browser is zone-blocked and would refuse to run.
if ($PSCommandPath) { try { Unblock-File -Path $PSCommandPath -ErrorAction SilentlyContinue } catch {} }

function Pause-AndExit($code) {
  try { Stop-Transcript | Out-Null } catch {}
  Write-Host ""
  Write-Host "Full log: $logPath" -ForegroundColor DarkGray
  if (-not $env:AGENT_SETUP_NOPAUSE) {
    try { Read-Host "Press Enter to close this window" | Out-Null } catch {}
  }
  exit $code
}
# Without this trap an unhandled error would end the script before any pause and the window
# would close before the message can be read.
trap {
  Write-Host ""
  Write-Host "UNHANDLED ERROR: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "$($_.InvocationInfo.PositionMessage)" -ForegroundColor DarkGray
  Pause-AndExit 1
}
function Fail($message) { Write-Host "ERROR: $message" -ForegroundColor Red; Pause-AndExit 1 }
function Ok($message)   { Write-Host $message -ForegroundColor Green }
# Azure returns the real reason (validation results, auth hints) in the HTTP body, which the
# default exception message hides behind a generic "(400) Bad Request". This digs it back out.
function Get-ErrorText($err) {
  if ($err.ErrorDetails -and $err.ErrorDetails.Message) {
    try {
      $parsed = $err.ErrorDetails.Message | ConvertFrom-Json
      if ($parsed.customProperties.ValidationResults) {
        return ($parsed.customProperties.ValidationResults | ForEach-Object { $_.message }) -join "; "
      }
      if ($parsed.message) { return $parsed.message }
    } catch {}
    return $err.ErrorDetails.Message
  }
  try {
    $resp = $err.Exception.Response
    if ($resp) {
      $reader = New-Object IO.StreamReader($resp.GetResponseStream())
      $text = $reader.ReadToEnd()
      if ($text) { return $text }
    }
  } catch {}
  return $err.Exception.Message
}

if (-not $pat) { Fail "No Azure DevOps PAT was embedded. Re-generate the script from the extension after saving your PAT." }
$auth    = @{ Authorization = "Basic " + [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$pat")) }
$projEnc = [uri]::EscapeDataString($project)

# --- 1. Resolve and download the agent package ------------------------------------
try {
  $agentDir = Join-Path $env:USERPROFILE "azagent"
  New-Item -ItemType Directory -Force -Path $agentDir | Out-Null
  Set-Location $agentDir
  Write-Host "Resolving the latest agent package..."
  $package = Invoke-RestMethod -Uri "$org/_apis/distributedtask/packages/agent?platform=win-x64&\`$top=1&api-version=$apiVersion" -Headers $auth
  $downloadUrl = $package.value[0].downloadUrl
  if (-not $downloadUrl) { Fail "Could not resolve the agent download URL. The PAT likely lacks the 'Agent Pools (Read & manage)' scope." }
} catch { Fail "Agent package lookup failed: $(Get-ErrorText $_)" }

# --- 2. Extract (skip if already unpacked) ----------------------------------------
try {
  if (-not (Test-Path (Join-Path $agentDir "config.cmd"))) {
    Write-Host "Downloading and extracting the agent..."
    Invoke-WebRequest -Uri $downloadUrl -OutFile agent.zip
    Expand-Archive -Path agent.zip -DestinationPath . -Force
  }
} catch { Fail "Agent download/extract failed: $($_.Exception.Message)" }

# --- 3. Reconcile the local installation with what Azure DevOps actually knows -----
# The common production failure: the agent was deleted in Azure DevOps while this machine still
# holds a registration. Starting the old service then never brings the agent back, so detect that
# case explicitly, clean up the orphan and register from scratch.
$agentName = $env:COMPUTERNAME
$poolEnc   = [uri]::EscapeDataString($pool)

function Get-PoolId {
  try {
    return (Invoke-RestMethod -Uri "$org/_apis/distributedtask/pools?poolName=$poolEnc&api-version=$apiVersion" -Headers $auth).value[0].id
  } catch { return $null }
}
function Get-RegisteredAgent($poolId) {
  if (-not $poolId) { return $null }
  try {
    return (Invoke-RestMethod -Uri "$org/_apis/distributedtask/pools/$poolId/agents?api-version=$apiVersion" -Headers $auth).value |
      Where-Object { $_.name -eq $agentName } | Select-Object -First 1
  } catch { return $null }
}
function Get-AgentServices {
  return @(Get-Service -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "vstsagent*" })
}
function Remove-OrphanedAgent {
  Write-Host "Removing the orphaned local agent installation..." -ForegroundColor Yellow
  Get-Process -Name Agent.Listener -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  foreach ($svc in Get-AgentServices) {
    try { Stop-Service -Name $svc.Name -Force -ErrorAction SilentlyContinue } catch {}
  }
  # Best effort: 'config remove' fails when the server-side agent is already deleted, which is
  # exactly this situation, so the leftovers are removed by hand afterwards.
  if (Test-Path (Join-Path $agentDir "config.cmd")) {
    try { & .\\config.cmd remove --unattended --auth pat --token $pat *> $null } catch {}
  }
  foreach ($svc in Get-AgentServices) {
    if (Get-Service -Name $svc.Name -ErrorAction SilentlyContinue) {
      try { & sc.exe delete $svc.Name *> $null } catch {}
    }
  }
  foreach ($leftover in @(".agent", ".credentials", ".credentials_rsaparams", ".service")) {
    Remove-Item (Join-Path $agentDir $leftover) -Force -ErrorAction SilentlyContinue
  }
}
function Show-AgentDiagnostics {
  Write-Host "--- Agent diagnostics -------------------------------------------" -ForegroundColor Yellow
  $svc = Get-AgentServices
  if ($svc) { $svc | ForEach-Object { Write-Host ("  service " + $_.Name + ": " + $_.Status) } }
  else { Write-Host "  no vstsagent* Windows service installed" }
  $proc = Get-Process -Name Agent.Listener -ErrorAction SilentlyContinue | Select-Object -First 1
  Write-Host ("  Agent.Listener process: " + $(if ($proc) { "running (pid " + $proc.Id + ")" } else { "not running" }))
  Write-Host ("  local registration file: " + $(if (Test-Path (Join-Path $agentDir ".agent")) { "present" } else { "missing" }))
  $diag = Join-Path $agentDir "_diag"
  if (Test-Path $diag) {
    $log = Get-ChildItem $diag -Filter "Agent_*.log" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($log) {
      Write-Host ("  last agent log: " + $log.FullName)
      Get-Content $log.FullName -Tail 15 -ErrorAction SilentlyContinue | ForEach-Object { Write-Host ("    " + $_) }
    }
  }
  Write-Host "-----------------------------------------------------------------" -ForegroundColor Yellow
}

$poolId = Get-PoolId
if (-not $poolId) {
  Fail "Agent pool '$pool' does not exist in $org. Create it from the extension (Agent setup) or in Project Settings > Agent pools, then run this script again."
}
$registered     = Get-RegisteredAgent $poolId
$hasLocalConfig = Test-Path (Join-Path $agentDir ".agent")

if ($hasLocalConfig -and -not $registered) {
  Write-Host "Agent '$agentName' is no longer registered in pool '$pool' (it was deleted in Azure DevOps), but this machine still has a local configuration." -ForegroundColor Yellow
  Remove-OrphanedAgent
  $hasLocalConfig = $false
} elseif ($registered -and -not $hasLocalConfig) {
  Write-Host "Azure DevOps still lists an agent named '$agentName' while this machine has no configuration. It will be replaced during registration." -ForegroundColor Yellow
}

try {
  $isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)
  $common  = @("--unattended","--url",$org,"--auth","pat","--token",$pat,"--pool",$pool,"--agent",$agentName,"--replace")
  if ($hasLocalConfig) {
    Write-Host "Existing agent registration found for '$agentName'. Activating it..."
    $service = Get-AgentServices | Where-Object { $_.Status -ne "Running" } | Select-Object -First 1
    if ($isAdmin -and $service) {
      Start-Service -Name $service.Name
      Ok "Existing Windows service '$($service.Name)' started."
    } elseif (-not (Get-Process -Name Agent.Listener -ErrorAction SilentlyContinue)) {
      Start-Process -FilePath (Join-Path $agentDir "run.cmd") -WindowStyle Minimized
      Ok "Existing agent runner started in the background."
    } else {
      Ok "Existing agent runner is already active."
    }
  } elseif ($isAdmin) {
    & .\\config.cmd @common --runAsService
    if ($LASTEXITCODE -ne 0) { Show-AgentDiagnostics; Fail "Agent configuration failed (exit $LASTEXITCODE). Check the pool name and PAT scope." }
    Ok "Agent installed as a Windows service in pool '$pool'."
  } else {
    & .\\config.cmd @common
    if ($LASTEXITCODE -ne 0) { Show-AgentDiagnostics; Fail "Agent configuration failed (exit $LASTEXITCODE). Check the pool name and PAT scope." }
    Start-Process -FilePath (Join-Path $agentDir "run.cmd") -WindowStyle Minimized
    Ok "Agent started in the background in pool '$pool' (runs until you log off)."
  }
} catch { Show-AgentDiagnostics; Fail "Agent setup failed: $($_.Exception.Message)" }

# --- 4. Do not continue before the agent actually reports online -------------------
Write-Host "Waiting for the agent to report online..."
$online = $false
for ($i = 0; $i -lt 60 -and -not $online; $i++) {
  $current = Get-RegisteredAgent $poolId
  if ($current -and $current.status -eq "online" -and $current.enabled -ne $false) { $online = $true; break }
  if ($current -and $current.enabled -eq $false) {
    Write-Host "Agent is registered but disabled in the pool. Enabling it..." -ForegroundColor Yellow
    try {
      $patch = @{ id = $current.id; enabled = $true } | ConvertTo-Json
      Invoke-RestMethod -Method Patch -Uri "$org/_apis/distributedtask/pools/$poolId/agents/$($current.id)?api-version=$apiVersion" -Headers $auth -ContentType "application/json" -Body $patch | Out-Null
    } catch { Write-Host "Could not enable the agent: $(Get-ErrorText $_)" -ForegroundColor Yellow }
  }
  Start-Sleep -Seconds 2
}
if (-not $online) {
  Show-AgentDiagnostics
  Fail "Agent '$agentName' did not come online in pool '$pool'. Nothing is queued so the pipeline cannot hang. Fix the points above and run this script again."
}
Ok "Agent '$agentName' is online in pool '$pool'."

if (-not $runPipeline) { Ok "Done. The agent is registered and online in pool '$pool'."; Pause-AndExit 0 }


# --- 5. Queue the pipeline --------------------------------------------------------
try {
  $definition = (Invoke-RestMethod -Uri "$org/$projEnc/_apis/build/definitions?name=$([uri]::EscapeDataString($pipeline))&api-version=$apiVersion" -Headers $auth).value[0]
  if (-not $definition) { Fail "Pipeline '$pipeline' was not found in project '$project'." }
  $body  = @{ definition = @{ id = $definition.id }; sourceBranch = "refs/heads/$branch" } | ConvertTo-Json
  $build = Invoke-RestMethod -Method Post -Uri "$org/$projEnc/_apis/build/builds?api-version=$apiVersion" -Headers $auth -ContentType "application/json" -Body $body
  Write-Host ("Pipeline queued: " + $build._links.web.href)
} catch { Fail "Could not queue the pipeline: $(Get-ErrorText $_)" }

# --- 6. Poll until the run completes ----------------------------------------------
try {
  Write-Host "Running the pipeline (this can take a few minutes)..."
  $deadline = (Get-Date).AddMinutes(30)
  do {
    Start-Sleep -Seconds 5
    $status = Invoke-RestMethod -Uri "$org/$projEnc/_apis/build/builds/$($build.id)?api-version=$apiVersion" -Headers $auth
    Write-Host ("  status: " + $status.status)
    if ((Get-Date) -gt $deadline) { Fail "Timed out waiting for the pipeline to finish. Open it in the browser: $($status._links.web.href)" }
  } while ($status.status -ne "completed")

  if ($status.result -eq "succeeded") {
    Ok ("PIPELINE SUCCEEDED (green): " + $status._links.web.href)
    Pause-AndExit 0
  } else {
    Write-Host ("Pipeline finished with result '" + $status.result + "': " + $status._links.web.href) -ForegroundColor Yellow
    Pause-AndExit 2
  }
} catch { Fail "Could not read the pipeline result: $(Get-ErrorText $_)" }
`;
}

/**
 * Linux/macOS counterpart of {@link buildWindowsAgentScript}: a single bash script that registers
 * the self-hosted agent (as a service when run as root, otherwise in the background), waits for it
 * to come online, queues the pipeline and polls until it finishes. Requires `curl` and `jq`.
 */
export function buildLinuxAgentScript(
  settings: AzureSettings,
  poolName: string,
  pipeline?: { name: string; branch: string },
): string {
  const orgUrl = `https://dev.azure.com/${settings.organization}`;
  const pool = poolName.trim() || "Default";
  const pat = settings.personalAccessToken.trim();
  const project = settings.project;
  const pipelineName = pipeline?.name ?? "";
  const branch = pipeline?.branch ?? "main";
  const runPipeline = pipeline ? "true" : "false";

  // NOTE: the bash body deliberately uses $VAR (never ${VAR}) and $(...) (never backticks) so it
  // does not collide with this TypeScript template literal. Real newlines are written as \\n.
  return `#!/usr/bin/env bash
# Bash script for Linux/macOS only. Do not paste this file into PowerShell.
# One-shot self-hosted agent + pipeline runner (Linux/macOS).
# Run on the machine that should execute the tests:
#   As root  -> the agent installs as a systemd service (recommended).
#   Non-root -> the agent runs in the background for this session.
set -uo pipefail

ORG="${orgUrl}"
PROJECT="${project}"
POOL="${pool}"
PAT="${pat}"
PIPELINE="${pipelineName}"
BRANCH="${branch}"
RUN_PIPELINE="${runPipeline}"
API="${API_VERSION}"

fail() { echo "ERROR: $*" >&2; exit 1; }

command -v curl >/dev/null 2>&1 || fail "curl is required. Install it, e.g. sudo apt-get install -y curl"
command -v jq   >/dev/null 2>&1 || fail "jq is required. Install it, e.g. sudo apt-get install -y jq"
test -n "$PAT" || fail "No Azure DevOps PAT was embedded. Re-generate the script from the extension after saving your PAT."

B64=$(printf ':%s' "$PAT" | base64 | tr -d '\\n')
AUTH="Authorization: Basic $B64"
PROJ_ENC=$(jq -rn --arg s "$PROJECT" '$s|@uri')

# --- 1. Resolve and download the agent package ------------------------------------
AGENT_DIR="$HOME/azagent"
mkdir -p "$AGENT_DIR"
cd "$AGENT_DIR" || fail "Cannot enter $AGENT_DIR"
echo "Resolving the latest agent package..."
PKG_URL=$(curl -sf -H "$AUTH" -G "$ORG/_apis/distributedtask/packages/agent" --data-urlencode "platform=linux-x64" --data-urlencode '$top=1' --data-urlencode "api-version=$API" | jq -r '.value[0].downloadUrl') || fail "Agent package lookup failed. The PAT likely lacks the 'Agent Pools (Read & manage)' scope."
test -n "$PKG_URL" -a "$PKG_URL" != "null" || fail "Could not resolve the agent download URL."

# --- 2. Extract (skip if already unpacked) ----------------------------------------
if [ ! -f "$AGENT_DIR/config.sh" ]; then
  echo "Downloading and extracting the agent..."
  curl -sSL "$PKG_URL" -o agent.tar.gz || fail "Agent download failed."
  tar xzf agent.tar.gz || fail "Agent extract failed."
fi

# --- 3. Reconcile the local installation with what Azure DevOps actually knows -----
# The common production failure: the agent was deleted in Azure DevOps while this machine still
# holds a registration. Restarting the old service then never brings it back, so detect that case,
# clean up the orphan and register from scratch.
AGENT_NAME="$(hostname)"
POOL_ID=$(curl -sf -H "$AUTH" -G "$ORG/_apis/distributedtask/pools" --data-urlencode "poolName=$POOL" --data-urlencode "api-version=$API" | jq -r '.value[0].id')
test -n "$POOL_ID" -a "$POOL_ID" != "null" || fail "Agent pool '$POOL' does not exist in $ORG. Create it from the extension (Agent setup) or in Project Settings > Agent pools, then run this script again."

agent_json() {
  curl -sf -H "$AUTH" "$ORG/_apis/distributedtask/pools/$POOL_ID/agents?api-version=$API" | jq -c --arg name "$AGENT_NAME" '[.value[] | select(.name==$name)] | .[0] // empty'
}
show_diagnostics() {
  echo "--- Agent diagnostics -------------------------------------------" >&2
  if pgrep -f "$AGENT_DIR/bin/Agent.Listener" >/dev/null 2>&1; then echo "  Agent.Listener: running" >&2; else echo "  Agent.Listener: not running" >&2; fi
  if [ -f "$AGENT_DIR/.agent" ]; then echo "  local registration file: present" >&2; else echo "  local registration file: missing" >&2; fi
  systemctl list-units --type=service --all 2>/dev/null | grep -i "vsts.agent" >&2 || true
  DIAG_LOG=$(ls -t "$AGENT_DIR"/_diag/Agent_*.log 2>/dev/null | head -n1)
  if [ -n "$DIAG_LOG" ]; then echo "  last agent log: $DIAG_LOG" >&2; tail -n 15 "$DIAG_LOG" >&2; fi
  if [ -f "$AGENT_DIR/agent.log" ]; then echo "  runner log tail:" >&2; tail -n 15 "$AGENT_DIR/agent.log" >&2; fi
  echo "-----------------------------------------------------------------" >&2
}
remove_orphaned_agent() {
  echo "Removing the orphaned local agent installation..."
  if [ "$(id -u)" -eq 0 ] && [ -x "$AGENT_DIR/svc.sh" ]; then
    "$AGENT_DIR/svc.sh" stop >/dev/null 2>&1 || true
    "$AGENT_DIR/svc.sh" uninstall >/dev/null 2>&1 || true
  fi
  pkill -f "$AGENT_DIR/bin/Agent.Listener" >/dev/null 2>&1 || true
  # 'config.sh remove' fails once the server-side agent is gone, so clean the leftovers by hand.
  if [ -x "$AGENT_DIR/config.sh" ]; then
    "$AGENT_DIR/config.sh" remove --unattended --auth pat --token "$PAT" >/dev/null 2>&1 || true
  fi
  rm -f "$AGENT_DIR/.agent" "$AGENT_DIR/.credentials" "$AGENT_DIR/.credentials_rsaparams" "$AGENT_DIR/.service"
}

REGISTERED=$(agent_json)
HAS_LOCAL_CONFIG="false"
if [ -f "$AGENT_DIR/.agent" ]; then HAS_LOCAL_CONFIG="true"; fi

if [ "$HAS_LOCAL_CONFIG" = "true" ] && [ -z "$REGISTERED" ]; then
  echo "Agent '$AGENT_NAME' is no longer registered in pool '$POOL' (it was deleted in Azure DevOps), but this machine still has a local configuration."
  remove_orphaned_agent
  HAS_LOCAL_CONFIG="false"
fi

if [ "$HAS_LOCAL_CONFIG" = "true" ]; then
  echo "Existing agent registration found for '$AGENT_NAME'. Activating it..."
else
  ./config.sh --unattended --acceptTeeEula --url "$ORG" --auth pat --token "$PAT" --pool "$POOL" --agent "$AGENT_NAME" --replace || { show_diagnostics; fail "Agent configuration failed. Check the pool name and PAT scope."; }
fi

if [ "$(id -u)" -eq 0 ]; then
  ./svc.sh install >/dev/null 2>&1 || true
  ./svc.sh start >/dev/null 2>&1 || { show_diagnostics; fail "Agent service failed to start."; }
  echo "Agent service active in pool '$POOL'."
else
  if ! pgrep -f "$AGENT_DIR/bin/Agent.Listener" >/dev/null 2>&1; then
    nohup ./run.sh >"$AGENT_DIR/agent.log" 2>&1 &
  fi
  echo "Agent runner active in pool '$POOL' (log: $AGENT_DIR/agent.log)."
fi

# --- 4. Do not continue before the agent actually reports online -------------------
echo "Waiting for the agent to report online..."
ONLINE="false"
for i in $(seq 1 60); do
  CURRENT=$(agent_json)
  if [ -n "$CURRENT" ]; then
    STATE=$(printf '%s' "$CURRENT" | jq -r '.status')
    ENABLED=$(printf '%s' "$CURRENT" | jq -r '.enabled')
    if [ "$STATE" = "online" ] && [ "$ENABLED" != "false" ]; then ONLINE="true"; break; fi
    if [ "$ENABLED" = "false" ]; then
      echo "Agent is registered but disabled in the pool. Enabling it..."
      AID=$(printf '%s' "$CURRENT" | jq -r '.id')
      curl -sS -H "$AUTH" -H "Content-Type: application/json" -X PATCH "$ORG/_apis/distributedtask/pools/$POOL_ID/agents/$AID?api-version=$API" -d "$(jq -nc --argjson id "$AID" '{id:$id,enabled:true}')" >/dev/null 2>&1 || true
    fi
  fi
  sleep 2
done
if [ "$ONLINE" != "true" ]; then
  show_diagnostics
  fail "Agent '$AGENT_NAME' did not come online in pool '$POOL'. Nothing was queued, so no pipeline can hang. Fix the points above and run this script again."
fi
echo "Agent '$AGENT_NAME' is online in pool '$POOL'."

if [ "$RUN_PIPELINE" != "true" ]; then
  echo "Done. The agent is registered and online in pool '$POOL'."
  exit 0
fi

# --- 5. Queue the pipeline --------------------------------------------------------
DEF_ID=$(curl -sf -H "$AUTH" -G "$ORG/$PROJ_ENC/_apis/build/definitions" --data-urlencode "name=$PIPELINE" --data-urlencode "api-version=$API" | jq -r '.value[0].id')
test -n "$DEF_ID" -a "$DEF_ID" != "null" || fail "Pipeline '$PIPELINE' was not found in project '$PROJECT'."
REQ=$(jq -nc --argjson id "$DEF_ID" --arg br "refs/heads/$BRANCH" '{definition:{id:$id},sourceBranch:$br}')
RESP=$(curl -sS -w '\\n%{http_code}' -H "$AUTH" -H "Content-Type: application/json" -X POST "$ORG/$PROJ_ENC/_apis/build/builds?api-version=$API" -d "$REQ")
CODE=$(printf '%s' "$RESP" | tail -n1)
JSON=$(printf '%s' "$RESP" | sed '$d')
if [ "$CODE" -lt 200 ] 2>/dev/null || [ "$CODE" -ge 300 ] 2>/dev/null; then
  MSG=$(printf '%s' "$JSON" | jq -r '(.customProperties.ValidationResults // [] | map(.message) | join("; ")) as $v | if ($v | length) > 0 then $v else (.message // .) end' 2>/dev/null)
  test -n "$MSG" || MSG="$JSON"
  fail "Could not queue the pipeline (HTTP $CODE): $MSG"
fi
BUILD_ID=$(printf '%s' "$JSON" | jq -r '.id')
WEB=$(printf '%s' "$JSON" | jq -r '._links.web.href')
test -n "$BUILD_ID" -a "$BUILD_ID" != "null" || fail "Could not queue the pipeline (no build id returned)."
echo "Pipeline queued: $WEB"

# --- 6. Poll until the run completes ----------------------------------------------
echo "Running the pipeline (this can take a few minutes)..."
DEADLINE=$(( $(date +%s) + 1800 ))
STATUS=""
RESULT=""
while true; do
  sleep 5
  INFO=$(curl -sf -H "$AUTH" "$ORG/$PROJ_ENC/_apis/build/builds/$BUILD_ID?api-version=$API")
  STATUS=$(printf '%s' "$INFO" | jq -r '.status')
  RESULT=$(printf '%s' "$INFO" | jq -r '.result')
  echo "  status: $STATUS"
  if [ "$STATUS" = "completed" ]; then break; fi
  if [ "$(date +%s)" -gt "$DEADLINE" ]; then fail "Timed out waiting for the pipeline. Open it: $WEB"; fi
done

if [ "$RESULT" = "succeeded" ]; then
  echo "PIPELINE SUCCEEDED (green): $WEB"
  exit 0
else
  echo "Pipeline finished with result '$RESULT': $WEB"
  exit 2
fi
`;
}
