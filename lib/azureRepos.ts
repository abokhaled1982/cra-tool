import type { AzureSettings, TemplateFile } from "../types";

function authHeaders(pat: string): HeadersInit {
  return {
    // Trimmed because copy-pasted tokens frequently carry a trailing newline/space.
    Authorization: `Basic ${btoa(`:${pat.trim()}`)}`,
    "Content-Type": "application/json",
  };
}

function apiBase(settings: AzureSettings): string {
  return `https://dev.azure.com/${encodeURIComponent(settings.organization)}/${encodeURIComponent(settings.project)}/_apis`;
}

/**
 * Git remote for a repository. Project names contain spaces ("Waleds Spielwiese"), so every
 * segment must be percent-encoded — an unencoded space makes `git clone` split the URL and fail
 * with "repository not found". The leading `org@` is what Azure DevOps itself hands out and lets
 * the credential manager pick the right account.
 */
export function buildCloneUrl(
  settings: AzureSettings,
  repositoryName: string,
): string {
  const org = encodeURIComponent(settings.organization);
  const project = encodeURIComponent(settings.project);
  const repo = encodeURIComponent(repositoryName);
  return `https://${org}@dev.azure.com/${org}/${project}/_git/${repo}`;
}

/** Browser URL of a repository (no `org@` prefix — that form is only for git remotes). */
export function buildRepositoryWebUrl(
  settings: AzureSettings,
  repositoryName: string,
): string {
  return (
    `https://dev.azure.com/${encodeURIComponent(settings.organization)}/` +
    `${encodeURIComponent(settings.project)}/_git/${encodeURIComponent(repositoryName)}`
  );
}

type Repository = { id: string; defaultBranch?: string };

export type RepositorySummary = {
  id: string;
  name: string;
  defaultBranch?: string;
};

/** Lists the Git repositories of the configured project, for pickers instead of free text. */
export async function listRepositories(
  settings: AzureSettings,
): Promise<RepositorySummary[]> {
  const url = `${apiBase(settings)}/git/repositories?api-version=7.1`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to list repositories: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  return (data.value ?? []).map((r: any) => ({
    id: r.id,
    name: r.name,
    defaultBranch: (r.defaultBranch ?? "").replace("refs/heads/", ""),
  }));
}

async function getProjectId(settings: AzureSettings): Promise<string> {
  const url = `https://dev.azure.com/${encodeURIComponent(settings.organization)}/_apis/projects/${encodeURIComponent(settings.project)}?api-version=7.1`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Project "${settings.project}" not found: ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  return data.id as string;
}

async function createRepository(
  settings: AzureSettings,
  repositoryName: string,
): Promise<Repository> {
  const projectId = await getProjectId(settings);
  const url = `${apiBase(settings)}/git/repositories?api-version=7.1`;
  const response = await fetch(url, {
    method: "POST",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify({ name: repositoryName, project: { id: projectId } }),
  });
  if (response.status === 403) {
    throw new Error(
      `The configured PAT lacks the Git "Create Repository" permission for project "${settings.project}". ` +
        `Ask a project admin to grant it (Project Settings > Repositories > Security), or create the ` +
        `repository "${repositoryName}" manually and try again.`,
    );
  }
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Failed to create repository "${repositoryName}": ${response.status} ${errorBody}`,
    );
  }
  return response.json();
}

/** Reads the repository, creating it in the configured Azure DevOps project first if it doesn't exist yet. */
async function getOrCreateRepository(
  settings: AzureSettings,
  repositoryName: string,
): Promise<Repository> {
  const url = `${apiBase(settings)}/git/repositories/${encodeURIComponent(repositoryName)}?api-version=7.1`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (response.status === 404) {
    return createRepository(settings, repositoryName);
  }
  if (response.status === 401) {
    throw new Error(
      `Azure DevOps rejected the PAT (401). Check Settings > Azure DevOps: the token must be copied ` +
        `without extra spaces/newlines, must not be expired, and needs Code (Read & Write) scope.`,
    );
  }
  if (!response.ok) {
    throw new Error(
      `Repository "${repositoryName}" could not be read: ${response.status} ${response.statusText}`,
    );
  }
  return response.json();
}

/** Ensures one repository exists without changing its files or branches. */
export async function ensureRepository(
  settings: AzureSettings,
  repositoryName: string,
): Promise<RepositorySummary> {
  const repo = await getOrCreateRepository(settings, repositoryName.trim());
  return {
    id: repo.id,
    name: repositoryName.trim(),
    defaultBranch: (repo.defaultBranch ?? "").replace("refs/heads/", ""),
  };
}

async function getBranchTip(
  settings: AzureSettings,
  repositoryId: string,
  branch: string,
): Promise<string | null> {
  const url = `${apiBase(settings)}/git/repositories/${repositoryId}/refs?filter=${encodeURIComponent(`heads/${branch}`)}&api-version=7.1`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to read branch "${branch}": ${response.status} ${response.statusText}`,
    );
  }
  const data = await response.json();
  const ref = data.value?.[0];
  return ref ? (ref.objectId as string) : null;
}

/** Paths (without leading slash) that already exist at the given branch tip, used to pick add vs. edit. */
async function getExistingPaths(
  settings: AzureSettings,
  repositoryId: string,
  branch: string,
): Promise<Set<string>> {
  const url = `${apiBase(settings)}/git/repositories/${repositoryId}/items?scopePath=/&recursionLevel=Full&versionDescriptor.version=${encodeURIComponent(branch)}&versionDescriptor.versionType=branch&api-version=7.1`;
  const response = await fetch(url, {
    headers: authHeaders(settings.personalAccessToken),
  });
  if (!response.ok) return new Set();
  const data = await response.json();
  return new Set(
    (data.value ?? []).map((item: { path: string }) =>
      item.path.replace(/^\//, ""),
    ),
  );
}

/**
 * Creates a new branch off `baseBranch` and commits all provided files to it in one push.
 * If the repository or `baseBranch` doesn't exist yet, it creates the repository and pushes
 * the initial commit straight to `baseBranch` instead (there is nothing to branch from, and no
 * PR is possible until a base branch exists), reporting that back via `initializedBaseBranch`.
 * If `newBranchName` already exists (e.g. re-running the wizard), the commit is appended to it
 * instead of failing, editing files that already exist there and adding the rest.
 */
export async function commitTemplateFiles(
  settings: AzureSettings,
  repositoryName: string,
  baseBranch: string,
  newBranchName: string,
  files: TemplateFile[],
  commitMessage: string,
): Promise<{ repositoryId: string; initializedBaseBranch: boolean }> {
  const repo = await getOrCreateRepository(settings, repositoryName);
  const baseObjectId = await getBranchTip(settings, repo.id, baseBranch);
  const initializedBaseBranch = baseObjectId === null;
  const targetBranch = initializedBaseBranch ? baseBranch : newBranchName;

  const existingTargetTip = initializedBaseBranch
    ? null
    : await getBranchTip(settings, repo.id, targetBranch);
  const oldObjectId =
    existingTargetTip ??
    baseObjectId ??
    "0000000000000000000000000000000000000000";
  const existingPaths = existingTargetTip
    ? await getExistingPaths(settings, repo.id, targetBranch)
    : new Set<string>();

  const url = `${apiBase(settings)}/git/repositories/${repo.id}/pushes?api-version=7.1`;
  const body = {
    refUpdates: [{ name: `refs/heads/${targetBranch}`, oldObjectId }],
    commits: [
      {
        comment: commitMessage,
        changes: files.map((file) => ({
          changeType: existingPaths.has(file.path) ? "edit" : "add",
          item: { path: `/${file.path}` },
          newContent: { content: file.content, contentType: "rawtext" },
        })),
      },
    ],
  };

  const response = await fetch(url, {
    method: "POST",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Failed to push template files: ${response.status} ${errorBody}`,
    );
  }

  return { repositoryId: repo.id, initializedBaseBranch };
}

export async function createPullRequest(
  settings: AzureSettings,
  repositoryId: string,
  sourceBranch: string,
  targetBranch: string,
  title: string,
  description: string,
): Promise<string> {
  const url = `${apiBase(settings)}/git/repositories/${repositoryId}/pullrequests?api-version=7.1`;
  const response = await fetch(url, {
    method: "POST",
    headers: authHeaders(settings.personalAccessToken),
    body: JSON.stringify({
      sourceRefName: `refs/heads/${sourceBranch}`,
      targetRefName: `refs/heads/${targetBranch}`,
      title,
      description,
    }),
  });
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Failed to create pull request: ${response.status} ${errorBody}`,
    );
  }
  const data = await response.json();
  return `${buildRepositoryWebUrl(settings, repositoryId)}/pullrequest/${data.pullRequestId}`;
}

/**
 * Clones a template repository live from Azure Repos: lists every file at the given branch
 * (default branch when omitted) and returns their raw contents. Uses the caller's PAT but the
 * template's own organization/project so a shared template can live outside the target project.
 *
 * When `scopePath` is given (e.g. "examples/basic-esm"), only that subtree is fetched and the
 * prefix is stripped from returned paths so a single example becomes a standalone project root.
 */
export async function fetchTemplateRepoFiles(
  pat: string,
  organization: string,
  project: string,
  repositoryName: string,
  branch?: string,
  scopePath?: string,
): Promise<TemplateFile[]> {
  const base = `https://dev.azure.com/${encodeURIComponent(organization)}/${encodeURIComponent(project)}/_apis`;
  const versionQuery = branch
    ? `&versionDescriptor.version=${encodeURIComponent(branch)}&versionDescriptor.versionType=branch`
    : "";

  const normalizedScope = scopePath
    ? `/${scopePath.replace(/^\/+|\/+$/g, "")}`
    : "/";
  const stripPrefix = normalizedScope === "/" ? "" : `${normalizedScope}/`;
  const listUrl = `${base}/git/repositories/${encodeURIComponent(repositoryName)}/items?scopePath=${encodeURIComponent(normalizedScope)}&recursionLevel=Full${versionQuery}&api-version=7.1`;
  const listResponse = await fetch(listUrl, { headers: authHeaders(pat) });
  if (!listResponse.ok) {
    throw new Error(
      `Template repository "${repositoryName}" could not be read: ${listResponse.status} ${listResponse.statusText}`,
    );
  }
  const listData = await listResponse.json();
  const blobs = (
    (listData.value ?? []) as {
      path: string;
      gitObjectType?: string;
      isFolder?: boolean;
    }[]
  ).filter((item) => item.gitObjectType === "blob" && !item.isFolder);

  return Promise.all(
    blobs.map(async (item) => {
      const relativeToScope = stripPrefix
        ? item.path.replace(stripPrefix, "")
        : item.path;
      const path = relativeToScope.replace(/^\//, "");
      const contentUrl = `${base}/git/repositories/${encodeURIComponent(repositoryName)}/items?path=${encodeURIComponent(item.path)}&includeContent=true${versionQuery}&api-version=7.1`;
      const contentResponse = await fetch(contentUrl, {
        headers: authHeaders(pat),
      });
      if (!contentResponse.ok) {
        throw new Error(
          `Template file "${path}" could not be read: ${contentResponse.status} ${contentResponse.statusText}`,
        );
      }
      return { path, content: await contentResponse.text() };
    }),
  );
}

/**
 * Fallback template source: reads the copy bundled under `public/templates/<repo>/` (produced by
 * scripts/copy-templates.mjs). Used when the live Azure Repos clone fails — e.g. the user has no
 * access to the template repositories. Mirrors fetchTemplateRepoFiles' scopePath stripping.
 */
export async function fetchLocalTemplateFiles(
  repositoryName: string,
  scopePath?: string,
): Promise<TemplateFile[]> {
  const baseDir = `templates/${repositoryName}`;
  const indexResponse = await fetch(`${baseDir}/__index.json`);
  if (!indexResponse.ok) {
    throw new Error(
      `Kein lokales Fallback-Template für „${repositoryName}“ gefunden (${indexResponse.status}).`,
    );
  }
  let paths = (await indexResponse.json()) as string[];
  const normalizedScope = scopePath ? scopePath.replace(/^\/+|\/+$/g, "") : "";
  const stripPrefix = normalizedScope ? `${normalizedScope}/` : "";
  if (stripPrefix) paths = paths.filter((path) => path.startsWith(stripPrefix));
  return Promise.all(
    paths.map(async (path) => {
      const fileResponse = await fetch(`${baseDir}/${path}`);
      if (!fileResponse.ok) {
        throw new Error(
          `Lokale Template-Datei „${path}“ konnte nicht gelesen werden (${fileResponse.status}).`,
        );
      }
      return {
        path: stripPrefix ? path.slice(stripPrefix.length) : path,
        content: await fileResponse.text(),
      };
    }),
  );
}
