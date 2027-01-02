// Dated, source-linked snapshot. Personal-repository and mirror-sync PRs are excluded from upstream totals.
export const contributionReviewedAt = "2027-01-02";
export const repositoryStarsReviewedAt = "2027-01-01";
export const contributionStatuses = ["merged", "open", "closed", "discussion", "related"] as const;
export type ContributionStatus = typeof contributionStatuses[number];
export type ContributionFilter = "all" | ContributionStatus;
export interface Contribution {
  repository: string;
  number: number;
  title: string;
  status: ContributionStatus;
  date: string;
  /** Verified GitHub submission, merge, closure or comment timestamp (UTC). */
  activityAt: string;
  url: string;
  summary: string;
}
// GitHub repository stargazer counts checked on repositoryStarsReviewedAt, not personal contribution metrics.
export const repositoryStars: Readonly<Record<string, number>> = {
  "pytorch/pytorch": 106616,
  "scipy/scipy": 15383,
  "sympy/sympy": 15257,
  "jupyter/notebook": 13517,
  "pydot/pydot": 1006,
  "Dewolf1/LipiGrade": 0,
  "traceopt-ai/traceml": 191,
  "scalingwolf/ssh-aimirror-mcp": 0,
  "anjalisrgi/toolschema-doctor": 0,
  "Sumi-tgupta/ecg-rough-fuzzy": 1,
  "is-a-dev/register": 12292,
  "plotly/plotly.py": 19013,
  "pytest-dev/pytest": 15157,
  "marimo-team/marimo": 24114,
  "HypothesisWorks/hypothesis": 9499
};
export const contributions: readonly Contribution[] = [
  {
    "repository": "pytorch/pytorch",
    "number": 212297,
    "title": "Consult maintainers on QuACK downstream fix",
    "status": "discussion",
    "date": "2027-01-02",
    "url": "https://github.com/pytorch/pytorch/issues/212297#issuecomment-8306264857",
    "summary": "Linked PR #212414 and asked whether maintainers prefer a downstream vendoring patch or an upstream fix followed by a pin update.",
    "activityAt": "2027-01-02T11:56:31Z"
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 80,
    "title": "Add disk-capacity simulation story",
    "status": "open",
    "date": "2027-01-02",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/80",
    "summary": "Adds a disk incident demo with isolated simulation state, CLI story selection and offline parity; 57 of 58 local Python tests passed, with the MCP protocol dependency unavailable.",
    "activityAt": "2027-01-02T11:29:05Z"
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 69,
    "title": "Scope disk-capacity simulation story",
    "status": "discussion",
    "date": "2027-01-02",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/issues/69#issuecomment-8305627140",
    "summary": "Proposed preserving the default simulation, adding a disk incident story with isolated state and regression tests; implementation submitted separately in PR #80.",
    "activityAt": "2027-01-02T11:20:23Z"
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 79,
    "title": "Reconnect dashboard after transient connection loss",
    "status": "open",
    "date": "2027-01-02",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/79",
    "summary": "Adds serialized polling, bounded exponential backoff, stale-data clearing and automatic recovery; 12 local Node harness tests reported passing. Browser and MCP protocol tests were not run locally.",
    "activityAt": "2027-01-02T11:17:43Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 60,
    "title": "Unify multi-rater human agreement evaluation",
    "status": "open",
    "date": "2027-01-02",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/60",
    "summary": "Extracts shared weighted kappa and ordinal agreement calculations, adds multi-rater CLI support and JSON output while preserving single-rater compatibility; 67 local tests reported passing.",
    "activityAt": "2027-01-02T11:07:43Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 59,
    "title": "Extend textbook readability evaluation",
    "status": "open",
    "date": "2027-01-02",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/59",
    "summary": "Adds fixed-window evaluation, document-cluster confidence intervals, baselines, validity guards, Roman numeral class parsing and structured JSON output; 68 local tests reported passing.",
    "activityAt": "2027-01-02T10:41:35Z"
  },
  {
    "repository": "pytorch/pytorch",
    "number": 212414,
    "title": "Fix QuACK cache path when username lookup fails",
    "status": "open",
    "date": "2027-01-02",
    "url": "https://github.com/pytorch/pytorch/pull/212414",
    "summary": "Add a downstream vendoring patch that falls back to a UID-based cache path when username resolution raises KeyError or OSError, preserving normal resolution and cache overrides. Five targeted checks reported passing locally; full vendoring and GPU checks were not run locally.",
    "activityAt": "2027-01-02T10:02:15Z"
  },
  {
    "repository": "pytorch/pytorch",
    "number": 201271,
    "title": "Investigate MixtureSameFamily broadcasted sampling",
    "status": "discussion",
    "date": "2027-01-02",
    "url": "https://github.com/pytorch/pytorch/issues/201271#issuecomment-8303898062",
    "summary": "Reproduced incorrect output shapes for broadcasted mixture and component batches on CPU; proposed expanding the mixture distribution before sampling and requested maintainer guidance. No PR submitted for this issue.",
    "activityAt": "2027-01-02T09:38:23Z"
  },
  {
    "repository": "pytorch/pytorch",
    "number": 212222,
    "title": "Preserve scalar dtypes in Inductor CPU-to-device transfers",
    "status": "open",
    "date": "2027-01-01",
    "url": "https://github.com/pytorch/pytorch/pull/212222",
    "summary": "Group CPU scalar placeholders by dtype to prevent unintended type promotion and precision loss; add mixed-dtype regression coverage.",
    "activityAt": "2027-01-01T06:48:38Z"
  },
  {
    "repository": "scipy/scipy",
    "number": 27537,
    "title": "Fix polynomial extension with differing orders",
    "status": "open",
    "date": "2027-01-01",
    "url": "https://github.com/scipy/scipy/pull/27537",
    "summary": "Correct coefficient alignment when prepending polynomials of unequal degree in PPoly and BPoly; 95 source-overlay tests reported passing.",
    "activityAt": "2027-01-01T08:03:38Z"
  },
  {
    "repository": "scipy/scipy",
    "number": 27538,
    "title": "Fix dendrogram failure when leaves are disabled",
    "status": "open",
    "date": "2027-01-01",
    "url": "https://github.com/scipy/scipy/pull/27538",
    "summary": "Avoid accessing the leaves list when disabled; add parametrized truncation regression tests.",
    "activityAt": "2027-01-01T08:11:21Z"
  },
  {
    "repository": "scipy/scipy",
    "number": 27539,
    "title": "Fix kstest distribution-name and callable inputs",
    "status": "open",
    "date": "2027-01-01",
    "url": "https://github.com/scipy/scipy/pull/27539",
    "summary": "Resolve named or callable distributions before array namespace detection; 90 source-overlay tests reported passing.",
    "activityAt": "2027-01-01T08:16:00Z"
  },
  {
    "repository": "sympy/sympy",
    "number": 32200,
    "title": "Fix matrix differentiation with symbolic derivative orders",
    "status": "open",
    "date": "2027-01-01",
    "url": "https://github.com/sympy/sympy/pull/32200",
    "summary": "Preserve unevaluated symbolic derivatives rather than calling unsupported mutable conversion; add matrix regression tests.",
    "activityAt": "2027-01-01T08:58:46Z"
  },
  {
    "repository": "sympy/sympy",
    "number": 32201,
    "title": "Preserve matrix types in Jordan form",
    "status": "open",
    "date": "2027-01-01",
    "url": "https://github.com/sympy/sympy/pull/32201",
    "summary": "Preserve dense/sparse and mutable/immutable transformation matrix types; add regression coverage across four matrix classes.",
    "activityAt": "2027-01-01T09:08:31Z"
  },
  {
    "repository": "sympy/sympy",
    "number": 32202,
    "title": "Fix boolean simplification in Matrix.log",
    "status": "open",
    "date": "2027-01-01",
    "url": "https://github.com/sympy/sympy/pull/32202",
    "summary": "Handle simplify=True using the existing simplification utility; add tests for boolean, default and callable options.",
    "activityAt": "2027-01-01T09:10:45Z"
  },
  {
    "repository": "marimo-team/marimo",
    "number": 12639,
    "title": "Preserve MCP tool execution error messages",
    "status": "discussion",
    "date": "2027-01-01",
    "url": "https://github.com/marimo-team/marimo/issues/12639#issuecomment-8275807114",
    "summary": "Verified the MCP 2.x exception-masking root cause and proposed translating expected tool errors while preserving unexpected-error masking; awaiting maintainer guidance.",
    "activityAt": "2027-01-01T07:22:13Z"
  },
  {
    "repository": "marimo-team/marimo",
    "number": 12638,
    "title": "Normalize notebook traceback data for MCP",
    "status": "discussion",
    "date": "2027-01-01",
    "url": "https://github.com/marimo-team/marimo/issues/12638#issuecomment-8275806619",
    "summary": "Identified a traceback type mismatch and proposed normalization; reported targeted tests and MCP output validation in the issue discussion. No upstream PR submitted.",
    "activityAt": "2027-01-01T07:22:11Z"
  },
  {
    "repository": "HypothesisWorks/hypothesis",
    "number": 5110,
    "title": "Investigate reproducibility in derandomized tests",
    "status": "discussion",
    "date": "2027-01-01",
    "url": "https://github.com/HypothesisWorks/hypothesis/issues/5110#issuecomment-8274290230",
    "summary": "Proposed isolating process-dependent local constants during derandomized runs and a subprocess regression test; awaiting maintainer guidance.",
    "activityAt": "2027-01-01T05:50:30Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 57,
    "title": "Split build_corpus outputs and pin Wikipedia revision metadata",
    "status": "open",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/57",
    "summary": "License-isolated corpus outputs, pinned Wikipedia revision metadata and six regression tests.",
    "activityAt": "2026-12-31T14:17:54Z"
  },
  {
    "repository": "jupyter/notebook",
    "number": 8180,
    "title": "Add a configurable keyboard shortcut for Zen mode",
    "status": "open",
    "date": "2026-12-31",
    "url": "https://github.com/jupyter/notebook/pull/8180",
    "summary": "Configurable Zen Mode shortcut and UI regression coverage.",
    "activityAt": "2026-12-31T11:37:37Z"
  },
  {
    "repository": "traceopt-ai/traceml",
    "number": 806,
    "title": "Skip tests when optional dependencies are unavailable",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/traceopt-ai/traceml/pull/806",
    "summary": "Optional-dependency-aware test skips for dashboard, model and integration suites.",
    "activityAt": "2026-12-31T13:26:47Z"
  },
  {
    "repository": "pydot/pydot",
    "number": 619,
    "title": "optimize add node by avoiding duplicate node reconstruction (#618)",
    "status": "open",
    "date": "2026-12-30",
    "url": "https://github.com/pydot/pydot/pull/619",
    "summary": "Avoid duplicate node reconstruction with direct dictionary lookup and a regression test.",
    "activityAt": "2026-12-30T16:16:18Z"
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 76,
    "title": "Filter dashboard hosts by name",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/76",
    "summary": "Filter monitored hosts by name in the dashboard.",
    "activityAt": "2026-12-31T12:40:50Z"
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 46,
    "title": "Show concise CLI messages for expected input errors",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/46",
    "summary": "Concise CLI diagnostics for expected input errors.",
    "activityAt": "2026-12-31T08:41:54Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 54,
    "title": "Treat Malayalam dot reph as a conjunct onset",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/54",
    "summary": "Treat Malayalam dot reph as a conjunct onset in readability processing.",
    "activityAt": "2026-12-31T08:02:37Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 53,
    "title": "Add experimental fixed-window training mode",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/53",
    "summary": "Experimental fixed-window training mode for reproducible comparison.",
    "activityAt": "2026-12-31T08:02:36Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 52,
    "title": "Support document-cluster bootstrap confidence intervals",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/52",
    "summary": "Document-cluster bootstrap confidence intervals for evaluation.",
    "activityAt": "2026-12-31T08:02:36Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 51,
    "title": "Add tier, domain and fixed-window filters to inspect-errors",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/51",
    "summary": "Tier, domain and fixed-window filters for error analysis.",
    "activityAt": "2026-12-31T08:02:36Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 50,
    "title": "Align Hindi readability baseline name with HGL",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/50",
    "summary": "Align the Hindi readability baseline name with HGL.",
    "activityAt": "2026-12-31T08:02:36Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 48,
    "title": "Enforce fixed-window word count bounds",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/48",
    "summary": "Enforce fixed-window word-count bounds.",
    "activityAt": "2026-12-31T08:02:36Z"
  },
  {
    "repository": "Dewolf1/LipiGrade",
    "number": 43,
    "title": "Fix word counts at unspaced sentence boundaries",
    "status": "merged",
    "date": "2026-12-30",
    "url": "https://github.com/Dewolf1/LipiGrade/pull/43",
    "summary": "Fix word counts at unspaced sentence boundaries.",
    "activityAt": "2026-12-30T20:00:06Z"
  },
  {
    "repository": "anjalisrgi/toolschema-doctor",
    "number": 31,
    "title": "CI: Add installed-wheel smoke tests across supported Python versions",
    "status": "merged",
    "date": "2027-01-01",
    "url": "https://github.com/anjalisrgi/toolschema-doctor/pull/31",
    "summary": "Installed-wheel smoke tests across supported Python versions on Ubuntu and Windows.",
    "activityAt": "2027-01-01T13:57:19Z"
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 18,
    "title": "Report host and field in configuration errors",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/18",
    "summary": "Report host and configuration field when validation fails.",
    "activityAt": "2026-12-31T06:46:53Z"
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 17,
    "title": "Stop monitor and dashboard cleanly on Ctrl+C",
    "status": "merged",
    "date": "2026-12-31",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/17",
    "summary": "Graceful monitor and dashboard shutdown on Ctrl+C.",
    "activityAt": "2026-12-31T06:45:00Z"
  },
  {
    "repository": "scalingwolf/ssh-aimirror-mcp",
    "number": 15,
    "title": "Add --version to the CLI",
    "status": "merged",
    "date": "2026-12-30",
    "url": "https://github.com/scalingwolf/ssh-aimirror-mcp/pull/15",
    "summary": "Add CLI version reporting.",
    "activityAt": "2026-12-30T18:14:16Z"
  },
  {
    "repository": "Sumi-tgupta/ecg-rough-fuzzy",
    "number": 1,
    "title": "Add Phase 2 fuzzy research engine and PulseLab improvements",
    "status": "related",
    "date": "2026-11-14",
    "url": "https://github.com/Sumi-tgupta/ecg-rough-fuzzy/pull/1",
    "summary": "Merged academic team research contribution; tracked separately from upstream software PRs.",
    "activityAt": "2026-11-14T04:01:02Z"
  },
  {
    "repository": "is-a-dev/register",
    "number": 58987,
    "title": "Choosing a subdomain for my personal portfolio",
    "status": "related",
    "date": "2026-10-29",
    "url": "https://github.com/is-a-dev/register/pull/58987",
    "summary": "Merged community domain registration; not counted as a software contribution.",
    "activityAt": "2026-10-29T08:33:08Z"
  },
  {
    "repository": "traceopt-ai/traceml",
    "number": 396,
    "title": "Export aggregator telemetry as structured OTLP Logs",
    "status": "discussion",
    "date": "2027-01-01",
    "url": "https://github.com/traceopt-ai/traceml/issues/396#issuecomment-8273521715",
    "summary": "Proposed OTLP HTTP/protobuf export and regression testing; requested maintainer confirmation. No PR submitted.",
    "activityAt": "2027-01-01T05:00:16Z"
  },
  {
    "repository": "jupyter/notebook",
    "number": 7137,
    "title": "Change the interface switcher widget",
    "status": "discussion",
    "date": "2026-12-31",
    "url": "https://github.com/jupyter/notebook/issues/7137#issuecomment-8253062138",
    "summary": "Reproduced keyboard navigation issue and asked for guidance on accessible widget design.",
    "activityAt": "2026-12-31T11:45:58Z"
  },
  {
    "repository": "plotly/plotly.py",
    "number": 6014,
    "title": "Improve errors for empty Plotly Express inputs",
    "status": "discussion",
    "date": "2026-12-31",
    "url": "https://github.com/plotly/plotly.py/issues/6014#issuecomment-8252716487",
    "summary": "Expressed interest in investigating empty-array handling when the issue is ready for a PR.",
    "activityAt": "2026-12-31T11:29:39Z"
  },
  {
    "repository": "anjalisrgi/toolschema-doctor",
    "number": 22,
    "title": "Suggest nearest #/$defs target for unresolved local $ref diagnostics",
    "status": "discussion",
    "date": "2026-12-31",
    "url": "https://github.com/anjalisrgi/toolschema-doctor/issues/22#issuecomment-8246674157",
    "summary": "Expressed interest in the issue; no upstream PR submitted.",
    "activityAt": "2026-12-31T06:40:29Z"
  },
  {
    "repository": "pytest-dev/pytest",
    "number": 12216,
    "title": "Indirect parametrization of dynamically marked fixtures",
    "status": "discussion",
    "date": "2026-12-30",
    "url": "https://github.com/pytest-dev/pytest/issues/12216#issuecomment-8218334084",
    "summary": "Reproduced the issue, shared a proposed fix and tests on a personal fork, and requested maintainer guidance. Not an upstream merge.",
    "activityAt": "2026-12-30T10:45:18Z"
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
  const rank = (entries: readonly Contribution[]) => entries.some(item => isUpstreamPR(item.status)) ? 0 : entries.some(item => item.status === "discussion") ? 1 : 2;
  return [...groups.entries()].sort((a,b) => rank(a[1]) - rank(b[1]) || (repositoryStars[b[0]] ?? 0) - (repositoryStars[a[0]] ?? 0) || b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([repository, entries]) => [repository, entries.sort((a,b) => Number(isUpstreamPR(b.status)) - Number(isUpstreamPR(a.status)) || b.activityAt.localeCompare(a.activityAt))] as const);
}
export const mergedRepositoryCount = new Set(contributions.filter(item => item.status === "merged").map(item => item.repository)).size;

export const isUpstreamPR = (status: ContributionStatus) => status === "open" || status === "merged" || status === "closed";
export function featuredContributionGroups(records: readonly Contribution[] = contributions) {
  return contributionGroups("all", records.filter(item => isUpstreamPR(item.status))).slice(0, 4);
}

