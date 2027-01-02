/** Dated evidence snapshots. Sources identify the exact measured scope, not live status. */
export const evidenceReviewedOn = "2 Jan 2027";

export interface ValidationMetric {
  value: string;
  label: string;
  scope: string;
  href: string;
}
export interface ProjectValidation {
  metrics: ValidationMetric[];
  demo: { title: string; steps: string[]; expected: string; asset?: { label: string; href: string } };
  limitation: string;
}
const repo = "https://github.com/Zephyrex21/";
const run = (name: string, id: string) => repo + name + "/actions/runs/" + id;
const file = (name: string, sha: string, path: string) => repo + name + "/blob/" + sha + "/" + path;
const ai = "ai-data-analyst-agent";
const rag = "agentic-rag-assistant";
const echo = "echo-ai-portfolio";
const chat = "chatsite-ai";
const cryptex = "cryptex-file-sharing";
const relay = "relay-download-manager";
const aiRev = "3c612a3b550ce9f5d091f1a2ff9f61dfc43da7fc";
const ragRev = "820344c45bfce33f26142928faef4c9c96295dff";

export const projectValidation: Record<string, ProjectValidation> = {
  [ai]: {
    metrics: [
      { value: "397 passed", label: "Automated tests", scope: "2 Jan CI · unit and mocked integration tests", href: run(ai, "53300517099") },
      { value: "116/116", label: "Local analytical questions", scope: "108 synthetic + 8 Iris dataset questions; bounded grammar", href: file(ai, aiRev, "docs/benchmark.md") },
      { value: "12/20 correct", label: "Real-data local challenge", scope: "2 Jan · 12/12 explicit, 0/8 harder questions (unsupported); 4/4 unanswerable local declines, zero API calls", href: "https://github.com/Zephyrex21/ai-data-analyst-agent/blob/176f346259ddf7191661e1f5272e674e642829ab/docs/benchmark-results/2027-01-02-real-data-challenge.json" },
      { value: "5/8 correct", label: "Live AI retest", scope: "Three HTTP 502 failures; single request per question", href: file(ai, aiRev, "docs/benchmark-results/2026-12-21-retest.json") },
    ],
    demo: { title: "Verify a calculation", asset: { label: "Sample sales CSV", href: "/demo/sales.csv" }, steps: ["Download the synthetic CSV and open the live project.", "Upload it and ask: What is the total revenue?", "Enable Dev Mode and inspect the execution and verification evidence."], expected: "Expected total: 360. The sample is synthetic; check the actual output against this known answer." },
    limitation: "2 Jan CI passed build, benchmarks and responsive Chromium regression at 390, 768 and 1440px after the runner compatibility fix. This is not a live provider or cross-browser evaluation. Local calculation correctness is not general AI accuracy.",
  },
  [rag]: {
    metrics: [
      { value: "381 passed", label: "Backend regression tests", scope: "27 Dec CI · route and regression suite", href: run(rag, "52138879471") },
      { value: "163 + 6", label: "Frontend tests + browser scenarios", scope: "27 Dec CI · mocked APIs in browser scenarios", href: run(rag, "52138879471") },
      { value: "32/34", label: "Expected facts retrieved", scope: "Offline lexical top-3 coverage; not live RAG accuracy", href: file(rag, ragRev, "docs/release-evidence.md") },
    ],
    demo: { title: "Inspect grounded citations", asset: { label: "Fictional pricing document", href: "/demo/reference.txt" }, steps: ["Open the live workspace and upload the fictional pricing document.", "Ask which plan supports 15 seats and 6,000 monthly transactions.", "Open the answer citation and compare it to the document."], expected: "Ledger Pro at $89/month; look for the source passage about unlimited seats and transactions." },
    limitation: "Live answer quality was smoke-tested on a small fictional corpus; no statistically meaningful production accuracy is established. Provider quota and indexing can affect the demo.",
  },
  [echo]: {
    metrics: [
      { value: "108 passed", label: "API and evidence tests", scope: "26 Dec verification workflow", href: run(echo, "51907039822") },
      { value: "24 projects", label: "Reviewed project catalog", scope: "Documented source excerpts; not a user count", href: file(echo, "6eaea326a6a30b66e3499d6cf63948f664682a27", "README.md") },
      { value: "Passed", label: "Browser verification", scope: "26 Dec CI · source ranking, navigation, focus and responsive checks", href: run(echo, "51907039822") },
    ],
    demo: { title: "Trace a skill to project evidence", steps: ["Open ECHO and select Projects → Library.", "Search for Query a spreadsheet.", "Open a matching record and follow its linked repository evidence."], expected: "A relevant project record with implementation details and source links; this walkthrough does not require a generated answer." },
    limitation: "The catalog and verification workflow demonstrate curated grounding, not external recruiter outcomes or independent adoption.",
  },
  [chat]: {
    metrics: [
      { value: "374 passed", label: "Unit and integration tests", scope: "18 Dec CI · 5 skipped tests", href: run(chat, "50251527183") },
      { value: "17/18", label: "Playwright scenarios", scope: "18 Dec CI · 17 passed, 1 skipped", href: run(chat, "50251527183") },
    ],
    demo: { title: "Check a website-grounded answer", steps: ["Open the live project and enter https://example.com/.", "Ask what the example domain is intended for.", "Open Sources and compare the answer to the cited passage."], expected: "A source-supported explanation of the domain's example/documentation purpose, if the scraper and answer provider are available." },
    limitation: "Browser and mocked integration coverage are not equivalent to live provider answer quality; external API availability and access requirements may affect this walkthrough.",
  },
  [cryptex]: {
    metrics: [
      { value: "592 passed", label: "Unit and regression tests", scope: "22 Dec CI · Node 24, not summed across runtimes", href: run(cryptex, "50956523626") },
      { value: "151 passed", label: "End-to-end checks", scope: "22 Dec CI · isolated E2E job", href: run(cryptex, "50956523626") },
      { value: "3 engines", label: "Cross-browser verification", scope: "Chromium, Firefox and WebKit jobs passed", href: run(cryptex, "50956523626") },
    ],
    demo: { title: "Try an encrypted share", asset: { label: "Non-sensitive test document", href: "/demo/reference.txt" }, steps: ["Upload only the synthetic test document, with encryption enabled and a short expiry.", "Open the generated read link in a private window and download the file.", "Compare the contents to the original, then remove the share with its management credential."], expected: "The downloaded text matches the original. The read link and management credential have separate permissions." },
    limitation: "Security checks cover the documented threat model, not an independent penetration test. Older plaintext objects and operational metadata have different protections.",
  },
  [relay]: {
    metrics: [
      { value: "9.4.1", label: "Stable Windows release", scope: "1 Jan · branding-only update; x64/x86/native ARM64 and Companion 2.0", href: repo + relay + "/releases/tag/v9.4.1" },
      { value: "Passed", label: "x64/x86 release CI", scope: "9.4.1 packages, branding and upgrade fixtures", href: run(relay, "53164596900") },
      { value: "Passed", label: "Native ARM64 release CI", scope: "9.4.1 native package and in-place upgrade fixtures", href: run(relay, "53164596989") },
    ],
    demo: { title: "Inspect a real Windows release", steps: ["Open the stable release and read the installation and rollback guidance.", "If comfortable installing unsigned software, compare its checksum first and use the matching Windows architecture.", "Try a small public test file and observe progress, pause/resume and the completed file."], expected: "A completed download with recoverable progress where the origin supports ranges; no speed advantage is asserted." },
    limitation: "The release CI validates package and upgrade fixtures, not device-wide compatibility or speed superiority. Physical scaling, Narrator and mounted low-storage recovery remain deferred. Installers are unsigned.",
  },
};
export function validationFor(codeLink: string): ProjectValidation | undefined {
  return projectValidation[codeLink.split("/").filter(Boolean).pop() ?? ""];
}
