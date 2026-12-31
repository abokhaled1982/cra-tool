import type { AzureSettings, DetectedWorkItem, TestCaseDraft } from "../types";

function authHeaders(pat: string): HeadersInit {
  // Azure DevOps PAT auth: Basic with empty username and the PAT as password.
  const token = btoa(`:${pat}`);
  return {
    Authorization: `Basic ${token}`,
    "Content-Type": "application/json-patch+json",
  };
}

function apiBase(settings: AzureSettings): string {
  return `https://dev.azure.com/${encodeURIComponent(settings.organization)}/${encodeURIComponent(settings.project)}/_apis`;
}

/** Reads a work item and normalizes fields the agent needs to classify it and draft tests. */
export async function fetchWorkItem(
  settings: AzureSettings,
  id: number,
): Promise<DetectedWorkItem> {
  const url = `${apiBase(settings)}/wit/workitems/${id}?$expand=all&api-version=7.1`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Basic ${btoa(`:${settings.personalAccessToken}`)}`,
    },
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load work item ${id}: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  const fields = data.fields ?? {};
  return {
    organization: settings.organization,
    project: settings.project,
    id: data.id,
    type: fields["System.WorkItemType"] ?? "Unknown",
    title: fields["System.Title"] ?? "",
    state: fields["System.State"] ?? "",
    description: stripHtml(fields["System.Description"] ?? ""),
    acceptanceCriteria: stripHtml(
      fields["Microsoft.VSTS.Common.AcceptanceCriteria"] ?? "",
    ),
    url: `https://dev.azure.com/${settings.organization}/${settings.project}/_workitems/edit/${data.id}`,
  };
}

function stripHtml(value: string): string {
  return value
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function readHeaders(pat: string): HeadersInit {
  return {
    Authorization: `Basic ${btoa(`:${pat}`)}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

export type ConnectionCheck =
  | { ok: true; projectName: string }
  | { ok: false; reason: string };

/** Validates organization, project and PAT in a single round-trip against Azure DevOps. */
export async function checkConnection(
  organization: string,
  project: string,
  pat: string,
): Promise<ConnectionCheck> {
  if (!organization.trim() || !project.trim() || !pat.trim())
    return {
      ok: false,
      reason: "Organisation, Projekt und PAT müssen ausgefüllt sein.",
    };
  const url = `https://dev.azure.com/${encodeURIComponent(organization)}/_apis/projects/${encodeURIComponent(project)}?api-version=7.1`;
  let response: Response;
  try {
    response = await fetch(url, { headers: readHeaders(pat) });
  } catch (e) {
    return { ok: false, reason: `Netzwerkfehler: ${(e as Error).message}` };
  }
  if (response.status === 401 || response.status === 203)
    return {
      ok: false,
      reason: "PAT ungültig oder ohne Zugriff auf diese Organisation.",
    };
  if (response.status === 404)
    return {
      ok: false,
      reason: `Projekt „${project}“ wurde in „${organization}“ nicht gefunden.`,
    };
  if (!response.ok)
    return {
      ok: false,
      reason: `Azure DevOps antwortete mit ${response.status} ${response.statusText}.`,
    };
  // A wrong PAT often yields a 200 sign-in page instead of JSON — treat a missing id as a failure.
  const data = await response.json().catch(() => null);
  if (!data || !data.id)
    return {
      ok: false,
      reason:
        "PAT ungültig oder ohne Projektzugriff – Azure DevOps hat kein Projekt zurückgegeben.",
    };
  return { ok: true, projectName: data.name ?? project };
}

export type WorkItemSummary = {
  id: number;
  title: string;
  type: string;
  state?: string;
};

async function fetchWorkItemsBatch(
  settings: AzureSettings,
  ids: number[],
): Promise<WorkItemSummary[]> {
  if (ids.length === 0) return [];
  const url = `${apiBase(settings)}/wit/workitemsbatch?api-version=7.1`;
  const response = await fetch(url, {
    method: "POST",
    headers: readHeaders(settings.personalAccessToken),
    body: JSON.stringify({
      ids,
      fields: ["System.Title", "System.WorkItemType", "System.State"],
    }),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load work items: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  return ((data.value ?? []) as any[]).map((item) => ({
    id: item.id,
    title: item.fields?.["System.Title"] ?? "",
    type: item.fields?.["System.WorkItemType"] ?? "",
    state: item.fields?.["System.State"] ?? "",
  }));
}

/** Returns the direct children (Hierarchy-Forward links) of a work item. */
export async function getChildWorkItems(
  settings: AzureSettings,
  id: number,
): Promise<WorkItemSummary[]> {
  const url = `${apiBase(settings)}/wit/workitems/${id}?$expand=relations&api-version=7.1`;
  const response = await fetch(url, {
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load children of ${id}: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  const childIds = ((data.relations ?? []) as any[])
    .filter((rel) => rel.rel === "System.LinkTypes.Hierarchy-Forward")
    .map((rel) => Number(String(rel.url).split("/").pop()))
    .filter((n) => Number.isFinite(n));
  return fetchWorkItemsBatch(settings, childIds);
}

/** Returns the parent work item (Hierarchy-Reverse link), or null when there is none. */
export async function getParentWorkItem(
  settings: AzureSettings,
  id: number,
): Promise<WorkItemSummary | null> {
  const url = `${apiBase(settings)}/wit/workitems/${id}?$expand=relations&api-version=7.1`;
  const response = await fetch(url, {
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load parent of ${id}: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  const parentId = ((data.relations ?? []) as any[])
    .filter((rel) => rel.rel === "System.LinkTypes.Hierarchy-Reverse")
    .map((rel) => Number(String(rel.url).split("/").pop()))
    .find((n) => Number.isFinite(n));
  if (!parentId) return null;
  const [parent] = await fetchWorkItemsBatch(settings, [parentId]);
  return parent ?? null;
}

/** Lists work items of a given type (e.g. "Feature", "User Story") via WIQL. */
export async function listWorkItems(
  settings: AzureSettings,
  type: string,
): Promise<WorkItemSummary[]> {
  const url = `${apiBase(settings)}/wit/wiql?api-version=7.1`;
  const query =
    `SELECT [System.Id] FROM WorkItems ` +
    `WHERE [System.TeamProject] = @project ` +
    `AND [System.WorkItemType] = '${type.replace(/'/g, "''")}' ` +
    `ORDER BY [System.ChangedDate] DESC`;
  const response = await fetch(url, {
    method: "POST",
    headers: readHeaders(settings.personalAccessToken),
    body: JSON.stringify({ query }),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to query ${type} items: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  const ids = ((data.workItems ?? []) as any[])
    .map((w) => w.id as number)
    .slice(0, 50);
  return fetchWorkItemsBatch(settings, ids);
}

/** Searches work items whose title contains the term (any type), newest first. */
export async function searchWorkItemsByTitle(
  settings: AzureSettings,
  term: string,
): Promise<WorkItemSummary[]> {
  const url = `${apiBase(settings)}/wit/wiql?api-version=7.1`;
  const query =
    `SELECT [System.Id] FROM WorkItems ` +
    `WHERE [System.TeamProject] = @project ` +
    `AND [System.Title] CONTAINS '${term.replace(/'/g, "''")}' ` +
    `ORDER BY [System.ChangedDate] DESC`;
  const response = await fetch(url, {
    method: "POST",
    headers: readHeaders(settings.personalAccessToken),
    body: JSON.stringify({ query }),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to search work items: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  const ids = ((data.workItems ?? []) as any[])
    .map((w) => w.id as number)
    .slice(0, 25);
  return fetchWorkItemsBatch(settings, ids);
}

const NON_BOARD_TYPES = [
  "Test Case",
  "Test Plan",
  "Test Suite",
  "Shared Steps",
  "Shared Parameter",
];

/**
 * Board items of any type (Epic, Feature, User Story, Task, Bug, …), newest first.
 * Optionally narrowed by a title term so one picker can serve search and browse.
 */
export async function listBoardItems(
  settings: AzureSettings,
  term = "",
): Promise<WorkItemSummary[]> {
  const cleaned = term.trim().replace(/^#/, "");
  if (/^\d+$/.test(cleaned)) {
    try {
      const item = await fetchWorkItem(settings, Number(cleaned));
      return [
        { id: item.id, title: item.title, type: item.type, state: item.state },
      ];
    } catch {
      return [];
    }
  }
  const url = `${apiBase(settings)}/wit/wiql?api-version=7.1`;
  const excluded = NON_BOARD_TYPES.map((t) => `'${t}'`).join(", ");
  const query =
    `SELECT [System.Id] FROM WorkItems ` +
    `WHERE [System.TeamProject] = @project ` +
    `AND [System.WorkItemType] NOT IN (${excluded}) ` +
    (cleaned
      ? `AND [System.Title] CONTAINS '${cleaned.replace(/'/g, "''")}' `
      : "") +
    `ORDER BY [System.ChangedDate] DESC`;
  const response = await fetch(url, {
    method: "POST",
    headers: readHeaders(settings.personalAccessToken),
    body: JSON.stringify({ query }),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to query board items: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  const ids = ((data.workItems ?? []) as any[])
    .map((w) => w.id as number)
    .slice(0, 30);
  return fetchWorkItemsBatch(settings, ids);
}

export type IterationSummary = { path: string; name: string };

/**
 * Sprints of the project. Reads the iteration classification tree rather than
 * `work/teamsettings/iterations`, which would only return the iterations of one specific team.
 */
export async function listIterations(
  settings: AzureSettings,
): Promise<IterationSummary[]> {
  const url = `${apiBase(settings)}/wit/classificationnodes/iterations?$depth=5&api-version=7.1`;
  const response = await fetch(url, {
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load iterations: ${response.status} ${response.statusText}`,
    );
  }
  const root = await response.json();
  const leaves: IterationSummary[] = [];
  const walk = (node: any, prefix: string) => {
    const path = prefix ? `${prefix}\\${node.name}` : node.name;
    const children = (node.children ?? []) as any[];
    if (children.length === 0) {
      // The root itself is only a container, never a selectable sprint.
      if (prefix) leaves.push({ path, name: node.name });
      return;
    }
    for (const child of children) walk(child, path);
  };
  walk(root, "");
  return leaves;
}

/** Patches arbitrary fields on a work item (e.g. System.State, System.Title, Priority). */
export async function updateWorkItemFields(
  settings: AzureSettings,
  id: number,
  fields: Record<string, unknown>,
): Promise<void> {
  const patchDoc = Object.entries(fields).map(([field, value]) => ({
    op: "add",
    path: `/fields/${field}`,
    value,
  }));
  const url = `${apiBase(settings)}/wit/workitems/${id}?api-version=7.1`;
  const response = await fetch(url, {
    method: "PATCH",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify(patchDoc),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Failed to update work item ${id}: ${response.status} ${body}`,
    );
  }
}

/** Adds a discussion comment to a work item. */
export async function addWorkItemComment(
  settings: AzureSettings,
  id: number,
  text: string,
): Promise<void> {
  const url = `${apiBase(settings)}/wit/workItems/${id}/comments?api-version=7.1-preview.4`;
  const response = await fetch(url, {
    method: "POST",
    headers: readHeaders(settings.personalAccessToken),
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to comment on ${id}: ${response.status} ${body}`);
  }
}

/** Creates a link/relation from one work item to another. */
export async function addWorkItemLink(
  settings: AzureSettings,
  sourceId: number,
  targetId: number,
  rel: string = "System.LinkTypes.Related",
): Promise<void> {
  const patchDoc = [
    {
      op: "add",
      path: "/relations/-",
      value: { rel, url: `${apiBase(settings)}/wit/workItems/${targetId}` },
    },
  ];
  const url = `${apiBase(settings)}/wit/workitems/${sourceId}?api-version=7.1`;
  const response = await fetch(url, {
    method: "PATCH",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify(patchDoc),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Failed to link ${sourceId}->${targetId}: ${response.status} ${body}`,
    );
  }
}

export type TestPlanSummary = { id: number; name: string };

/** Creates a test plan in the configured Azure DevOps project. */
export async function createTestPlan(
  settings: AzureSettings,
  name: string,
): Promise<TestPlanSummary> {
  const response = await fetch(
    `${apiBase(settings)}/testplan/plans?api-version=7.1-preview.1`,
    {
      method: "POST",
      headers: readHeaders(settings.personalAccessToken),
      body: JSON.stringify({ name }),
    },
  );
  if (!response.ok) {
    throw new Error(
      `Failed to create test plan: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  return { id: data.id, name: data.name ?? name };
}

/** Lists the test plans in the configured project. */
export async function listTestPlans(
  settings: AzureSettings,
): Promise<TestPlanSummary[]> {
  const url = `${apiBase(settings)}/testplan/plans?api-version=7.1`;
  const response = await fetch(url, {
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load test plans: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  return ((data.value ?? []) as any[]).map((plan) => ({
    id: plan.id,
    name: plan.name,
  }));
}

/**
 * Best-effort match of test plans that belong to a feature. Azure has no native feature->plan
 * link, so we match by the feature title/id appearing in the plan name (the naming convention the
 * Test Management area uses).
 */
export async function findTestPlansForFeature(
  settings: AzureSettings,
  feature: { id: number; title: string },
): Promise<TestPlanSummary[]> {
  const plans = await listTestPlans(settings);
  const title = feature.title.trim().toLowerCase();
  const idTokens = [`#${feature.id}`, `fe-${feature.id}`, `${feature.id}`];
  return plans.filter((plan) => {
    const name = plan.name.toLowerCase();
    return (
      (title.length > 2 && name.includes(title)) ||
      idTokens.some((token) => name.includes(token))
    );
  });
}

export type TestSuiteSummary = { id: number; name: string };

/** Lists the suites of a test plan so the default suite can be picked instead of typed. */
export async function listTestSuites(
  settings: AzureSettings,
  planId: number,
): Promise<TestSuiteSummary[]> {
  const url = `${apiBase(settings)}/testplan/Plans/${planId}/suites?api-version=7.1`;
  const response = await fetch(url, {
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load test suites: ${response.status} ${response.statusText}`,
    );
  }
  return (((await response.json()).value ?? []) as any[]).map((s) => ({
    id: Number(s.id),
    name: s.name ?? `Suite ${s.id}`,
  }));
}

/** Returns the test cases contained in a test plan (across its suites). */
export async function getTestPlanTestCases(
  settings: AzureSettings,
  planId: number,
): Promise<WorkItemSummary[]> {
  const suitesUrl = `${apiBase(settings)}/testplan/Plans/${planId}/suites?api-version=7.1`;
  const suitesResponse = await fetch(suitesUrl, {
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!suitesResponse.ok) {
    throw new Error(
      `Failed to load test suites: ${suitesResponse.status} ${suitesResponse.statusText}`,
    );
  }
  const suites = ((await suitesResponse.json()).value ?? []) as any[];
  const seen = new Set<number>();
  const result: WorkItemSummary[] = [];
  // Query the first few suites so a plan's cases show up without a huge call fan-out.
  for (const suite of suites.slice(0, 10)) {
    const tcUrl = `${apiBase(settings)}/testplan/Plans/${planId}/Suites/${suite.id}/TestCase?api-version=7.1`;
    const tcResponse = await fetch(tcUrl, {
      headers: readHeaders(settings.personalAccessToken),
    });
    if (!tcResponse.ok) continue;
    const cases = ((await tcResponse.json()).value ?? []) as any[];
    for (const entry of cases) {
      const wi = entry.workItem ?? {};
      const id = Number(wi.id);
      if (!Number.isFinite(id) || seen.has(id)) continue;
      seen.add(id);
      result.push({
        id,
        title: wi.name ?? `Test Case ${id}`,
        type: "Test Case",
      });
    }
  }
  return result;
}

/**
 * Creates a Test Case work item and, if a plan/suite is configured, adds it to that suite
 * via the Test Plans API so it shows up in Azure Test Plans immediately.
 */
export async function createTestCase(
  settings: AzureSettings,
  draft: TestCaseDraft,
): Promise<number> {
  const stepsXml = buildStepsXml(draft.steps);
  const parentRelation =
    Number.isInteger(draft.sourceWorkItemId) && draft.sourceWorkItemId > 0
      ? [
          {
            op: "add",
            path: "/relations/-",
            value: {
              rel: "System.LinkTypes.Hierarchy-Reverse",
              url: `${apiBase(settings)}/wit/workItems/${draft.sourceWorkItemId}`,
            },
          },
        ]
      : [];
  const patchDoc = [
    { op: "add", path: "/fields/System.Title", value: draft.title },
    {
      op: "add",
      path: "/fields/Microsoft.VSTS.Common.Priority",
      value: draft.priority,
    },
    { op: "add", path: "/fields/Microsoft.VSTS.TCM.Steps", value: stepsXml },
    ...(draft.preconditions
      ? [
          {
            op: "add",
            path: "/fields/System.Description",
            value: draft.preconditions,
          },
        ]
      : []),
    ...parentRelation,
  ];

  const url = `${apiBase(settings)}/wit/workitems/$Test%20Case?api-version=7.1`;
  let response = await fetch(url, {
    method: "POST",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify(patchDoc),
  });
  if (!response.ok && response.status === 404 && parentRelation.length > 0) {
    response = await fetch(url, {
      method: "POST",
      headers: authHeaders(settings.personalAccessToken),
      body: JSON.stringify(
        patchDoc.filter((operation) => operation.path !== "/relations/-"),
      ),
    });
  }
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to create test case: ${response.status} ${body}`);
  }
  const created = await response.json();
  const testCaseId: number = created.id;

  // A configured plan is enough; the suite is resolved (falling back to the plan's root)
  // so a stale suite id can never block adding the case to its plan.
  if (settings.testPlanId) {
    await addTestCaseToSuite(settings, testCaseId);
  }

  return testCaseId;
}

/** Returns the plan's root suite id (the suite without a parent), used as a safe default target. */
async function getPlanRootSuiteId(
  settings: AzureSettings,
  planId: string,
): Promise<string | null> {
  const url = `${apiBase(settings)}/testplan/Plans/${planId}/suites?api-version=7.1`;
  const response = await fetch(url, {
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!response.ok) return null;
  const suites = (((await response.json()).value ?? []) as any[]).map((s) => ({
    id: Number(s.id),
    parentSuite: s.parentSuite,
  }));
  const root = suites.find((s) => !s.parentSuite) ?? suites[0];
  return root ? String(root.id) : null;
}

async function addTestCaseToSuite(
  settings: AzureSettings,
  testCaseId: number,
): Promise<void> {
  const headers = {
    Authorization: `Basic ${btoa(`:${settings.personalAccessToken}`)}`,
    "Content-Type": "application/json",
  };
  const body = JSON.stringify([{ workItem: { id: String(testCaseId) } }]);
  const suiteUrl = (suiteId: string) =>
    `${apiBase(settings)}/testplan/Plans/${settings.testPlanId}/Suites/${suiteId}/TestCase?api-version=7.1`;

  // Try the configured suite first; if it is missing or stale (404), fall back to the plan's root suite.
  if (settings.testSuiteId) {
    const response = await fetch(suiteUrl(settings.testSuiteId), {
      method: "POST",
      headers,
      body,
    });
    if (response.ok) return;
    if (response.status !== 404) {
      throw new Error(
        `Failed to add test case to suite: ${response.status} ${await response.text()}`,
      );
    }
  }

  const rootSuiteId = await getPlanRootSuiteId(settings, settings.testPlanId!);
  if (!rootSuiteId) {
    throw new Error(
      `Der Test Case wurde erstellt, aber der Test Plan #${settings.testPlanId} hat keine erreichbare Suite.`,
    );
  }
  const rootResponse = await fetch(suiteUrl(rootSuiteId), {
    method: "POST",
    headers,
    body,
  });
  if (!rootResponse.ok) {
    throw new Error(
      `Failed to add test case to suite: ${rootResponse.status} ${await rootResponse.text()}`,
    );
  }
}

/** Updates an existing Test Case work item's title, priority, steps and preconditions. */
export async function updateTestCase(
  settings: AzureSettings,
  id: number,
  draft: TestCaseDraft,
): Promise<void> {
  const patchDoc = [
    { op: "add", path: "/fields/System.Title", value: draft.title },
    {
      op: "add",
      path: "/fields/Microsoft.VSTS.Common.Priority",
      value: draft.priority,
    },
    {
      op: "add",
      path: "/fields/Microsoft.VSTS.TCM.Steps",
      value: buildStepsXml(draft.steps),
    },
    ...(draft.preconditions
      ? [
          {
            op: "add",
            path: "/fields/System.Description",
            value: draft.preconditions,
          },
        ]
      : []),
  ];
  const url = `${apiBase(settings)}/wit/workitems/${id}?api-version=7.1`;
  const response = await fetch(url, {
    method: "PATCH",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify(patchDoc),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Failed to update test case ${id}: ${response.status} ${body}`,
    );
  }
}

/** Moves a work item to the recycle bin. Destructive — callers must gate this behind a typed confirmation. */
export async function deleteWorkItem(
  settings: AzureSettings,
  id: number,
): Promise<void> {
  const url = `${apiBase(settings)}/wit/workitems/${id}?api-version=7.1`;
  const response = await fetch(url, {
    method: "DELETE",
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Failed to delete work item ${id}: ${response.status} ${body}`,
    );
  }
}

function buildStepsXml(steps: TestCaseDraft["steps"]): string {
  const escape = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const stepNodes = steps
    .map(
      (step, index) => `
    <step id="${index + 1}" type="ActionStep">
      <parameterizedString isformatted="true">&lt;DIV&gt;${escape(step.action)}&lt;/DIV&gt;</parameterizedString>
      <parameterizedString isformatted="true">&lt;DIV&gt;${escape(step.expectedResult)}&lt;/DIV&gt;</parameterizedString>
      <description/>
    </step>`,
    )
    .join("");
  return `<steps id="0" last="${steps.length}">${stepNodes}\n  </steps>`;
}

/** Reverses buildStepsXml: extracts action/expected-result pairs from the TCM Steps field. */
function parseStepsXml(xml: string): TestCaseDraft["steps"] {
  if (!xml) return [];
  try {
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    return Array.from(doc.getElementsByTagName("step")).map((node) => {
      const strings = Array.from(
        node.getElementsByTagName("parameterizedString"),
      );
      return {
        id: crypto.randomUUID(),
        action: stripHtml(strings[0]?.textContent ?? ""),
        expectedResult: stripHtml(strings[1]?.textContent ?? ""),
      };
    });
  } catch {
    return [];
  }
}

/** Reads an existing Test Case's real steps and preconditions, for the edit flow. */
export async function getTestCaseSteps(
  settings: AzureSettings,
  id: number,
): Promise<{ preconditions: string; steps: TestCaseDraft["steps"] }> {
  const url = `${apiBase(settings)}/wit/workitems/${id}?api-version=7.1`;
  const response = await fetch(url, {
    headers: readHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load test case ${id}: ${response.status} ${response.statusText}`,
    );
  }
  const fields = (await response.json()).fields ?? {};
  const steps = parseStepsXml(fields["Microsoft.VSTS.TCM.Steps"] ?? "");
  return {
    preconditions: stripHtml(fields["System.Description"] ?? ""),
    steps:
      steps.length > 0
        ? steps
        : [{ id: crypto.randomUUID(), action: "", expectedResult: "" }],
  };
}
