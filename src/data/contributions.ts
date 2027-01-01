// Dated, source-linked snapshot. Personal-repository and mirror-sync PRs are excluded from upstream totals.
export const contributionReviewedAt = "2027-01-01";
export const contributionStatuses = ["merged", "open", "closed", "discussion", "related"] as const;
export type ContributionStatus = typeof contributionStatuses[number];
export type ContributionFilter = "all" | ContributionStatus;
export interface Contribution {
  repository: string;
  number: number;
  title: string;
  status: ContributionStatus;
  date: string;
  url: string;
  summary: string;
}
export const contributions: readonly Contribution[] = [
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 57,
    "title": "Split build_corpus outputs and pin Wikipedia revision metadata",
    "status": "open",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/57",
    "summary": "License-isolated corpus outputs, pinned Wikipedia revision metadata and six regression tests."
  },
  {
    "repository": "jupyter/notebook",
    "number": 8180,
    "title": "Add a configurable keyboard shortcut for Zen mode",
    "status": "open",
    "date": "2026-12-31",
    "url": "https://github.com/jupyter/notebook/pull/8180",
    "summary": "Configurable Zen Mode shortcut and UI regression coverage."
  },
  {
    "repository": "traceopt-ai/traceml",
    "number": 806,
    "title": "Skip tests when optional dependencies are unavailable",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/traceopt-ai/traceml/pull/806",
    "summary": "Optional-dependency-aware test skips for dashboard, model and integration suites."
  },
  {
    "repository": "pydot/pydot",
    "number": 619,
    "title": "optimize add node by avoiding duplicate node reconstruction (#618)",
    "status": "open",
    "date": "2026-12-30",
    "url": "https://github.com/pydot/pydot/pull/619",
    "summary": "Avoid duplicate node reconstruction with direct dictionary lookup and a regression test."
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 76,
    "title": "Filter dashboard hosts by name",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/76",
    "summary": "Filter monitored hosts by name in the dashboard."
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 46,
    "title": "Show concise CLI messages for expected input errors",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/46",
    "summary": "Concise CLI diagnostics for expected input errors."
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 54,
    "title": "Treat Malayalam dot reph as a conjunct onset",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/54",
    "summary": "Treat Malayalam dot reph as a conjunct onset in readability processing."
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 53,
    "title": "Add experimental fixed-window training mode",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/53",
    "summary": "Experimental fixed-window training mode for reproducible comparison."
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 52,
    "title": "Support document-cluster bootstrap confidence intervals",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/52",
    "summary": "Document-cluster bootstrap confidence intervals for evaluation."
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 51,
    "title": "Add tier, domain and fixed-window filters to inspect-errors",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/51",
    "summary": "Tier, domain and fixed-window filters for error analysis."
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 50,
    "title": "Align Hindi readability baseline name with HGL",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/50",
    "summary": "Align the Hindi readability baseline name with HGL."
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 48,
    "title": "Enforce fixed-window word count bounds",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/48",
    "summary": "Enforce fixed-window word-count bounds."
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 43,
    "title": "Fix word counts at unspaced sentence boundaries",
    "status": "merged",
    "date": "2026-12-30",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/43",
    "summary": "Fix word counts at unspaced sentence boundaries."
  },
  {
    "repository": "anjalisrgi/toolschema-doctor",
    "number": 31,
    "title": "CI: Add installed-wheel smoke tests across supported Python versions",
    "status": "open",
    "date": "2026-12-31",
    "url": "https://github.com/anjalisrgi/toolschema-doctor/pull/31",
    "summary": "Installed-wheel smoke tests across supported Python versions on Ubuntu and Windows."
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 18,
    "title": "Report host and field in configuration errors",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/18",
    "summary": "Report host and configuration field when validation fails."
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 17,
    "title": "Stop monitor and dashboard cleanly on Ctrl+C",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/17",
    "summary": "Graceful monitor and dashboard shutdown on Ctrl+C."
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 15,
    "title": "Add --version to the CLI",
    "status": "merged",
    "date": "2026-12-30",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/15",
    "summary": "Add CLI version reporting."
  },
  {
    "repository": "Sumi-tgupta/ecg-rough-fuzzy",
    "number": 1,
    "title": "Add Phase 2 fuzzy research engine and PulseLab improvements",
    "status": "related",
    "date": "2026-11-14",
    "url": "https://github.com/Sumi-tgupta/ecg-rough-fuzzy/pull/1",
    "summary": "Merged academic team research contribution; tracked separately from upstream software PRs."
  },
  {
    "repository": "is-a-dev/register",
    "number": 58987,
    "title": "Choosing a subdomain for my personal portfolio",
    "status": "related",
    "date": "2026-10-29",
    "url": "https://github.com/is-a-dev/register/pull/58987",
    "summary": "Merged community domain registration; not counted as a software contribution."
  },
  {
    "repository": "traceopt-ai/traceml",
    "number": 396,
    "title": "Export aggregator telemetry as structured OTLP Logs",
    "status": "discussion",
    "date": "2027-01-01",
    "url": "https://github.com/traceopt-ai/traceml/issues/396#issuecomment-8273521715",
    "summary": "Proposed OTLP HTTP/protobuf export and regression testing; requested maintainer confirmation. No PR submitted."
  },
  {
    "repository": "jupyter/notebook",
    "number": 7137,
    "title": "Change the interface switcher widget",
    "status": "discussion",
    "date": "2026-12-31",
    "url": "https://github.com/jupyter/notebook/issues/7137#issuecomment-8253062138",
    "summary": "Reproduced keyboard navigation issue and asked for guidance on accessible widget design."
  },
  {
    "repository": "plotly/plotly.py",
    "number": 6014,
    "title": "Improve errors for empty Plotly Express inputs",
    "status": "discussion",
    "date": "2026-12-31",
    "url": "https://github.com/plotly/plotly.py/issues/6014#issuecomment-8252716487",
    "summary": "Expressed interest in investigating empty-array handling when the issue is ready for a PR."
  },
  {
    "repository": "anjalisrgi/toolschema-doctor",
    "number": 22,
    "title": "Suggest nearest #/$defs target for unresolved local $ref diagnostics",
    "status": "discussion",
    "date": "2026-12-31",
    "url": "https://github.com/anjalisrgi/toolschema-doctor/issues/22#issuecomment-8246674157",
    "summary": "Expressed interest in the issue; no upstream PR submitted."
  },
  {
    "repository": "pytest-dev/pytest",
    "number": 12216,
    "title": "Indirect parametrization of dynamically marked fixtures",
    "status": "discussion",
    "date": "2026-12-30",
    "url": "https://github.com/pytest-dev/pytest/issues/12216#issuecomment-8218334084",
    "summary": "Reproduced the issue, shared a proposed fix and tests on a personal fork, and requested maintainer guidance. Not an upstream merge."
  }
];
export function contributionCount(status: ContributionFilter, records: readonly Contribution[] = contributions) {
  return records.filter(item => status === "all" || item.status === status).length;
}
export function contributionGroups(status: ContributionFilter, records: readonly Contribution[] = contributions) {
  const groups = new Map<string, Contribution[]>();
  for (const item of records) {
    if (status !== "all" && item.status !== status) continue;
    const group = groups.get(item.repository) ?? [];
    group.push(item);
    groups.set(item.repository, group);
  }
  return [...groups.entries()].sort((a,b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}
export const mergedRepositoryCount = new Set(contributions.filter(item => item.status === "merged").map(item => item.repository)).size;
