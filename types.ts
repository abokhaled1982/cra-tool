/** Gemeinsame Typen für die Azure-DevOps-Bausteine in lib/. */
export type AzureSettings = {
  organization: string;
  project: string;
  personalAccessToken: string;
  testPlanId?: string;
  testSuiteId?: string;
};

export type DetectedWorkItem = {
  organization: string;
  project: string;
  id: number;
  type: string;
  title: string;
  state: string;
  description: string;
  acceptanceCriteria: string;
  url: string;
};

export type TestCaseDraft = {
  title: string;
  priority: number;
  preconditions: string;
  steps: { id: string; action: string; expectedResult: string }[];
  sourceWorkItemId: number;
};

export type TemplateFile = { path: string; content: string };
