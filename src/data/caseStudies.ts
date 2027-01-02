export const projectTracks = ["All projects", "AI / ML", "Data science", "Software engineering"] as const;
export type ProjectTrack = typeof projectTracks[number];
type Focus = Exclude<ProjectTrack, "All projects">;

export interface CaseStudy {
  tracks: Focus[];
  evidence: string;
  qualifier: string;
  problem: string;
  solution: string;
  architecture: string[];
  tradeOff: string;
  links: { label: string; href: string }[];
}

// Evidence sources reviewed 2 Jan 2027. Earlier measurements retain their original dates.
// Results are scoped to the published evaluation; they are not portfolio tests.
const repo = "https://github.com/Zephyrex21/";
export const caseStudies: Record<string, CaseStudy> = {
  "ai-data-analyst-agent": {
    tracks: ["AI / ML", "Data science"],
    evidence: "116/116 local analytical checks",
    qualifier: "397 automated tests passed on Dec 21; Jan 2 challenge: 12/20 answerable local questions correct, 8 unsupported.",
    problem: "Language models can confidently report incorrect spreadsheet calculations or misunderstand the schema.",
    solution: "Compile a supported, schema-bound analytical plan into actual SQL, execute with DuckDB-WASM, and compare results against an independent JavaScript calculation. Route other tasks to validated SQL or Python, with explicit limitations.",
    architecture: ["Question + schema", "Plan / validation", "DuckDB or Python", "Verification + result"],
    tradeOff: "The deterministic planner covers a bounded grammar, not all natural language. In the Jan 2 fixed public-data challenge, all eight harder queries were unsupported; all four unanswerable queries were declined by the local planner. The separate live retest was 5/8 correct with three HTTP 502 failures; offline correctness is not general AI accuracy.",
    links: [
      { label: "Benchmark methodology & results", href: repo + "ai-data-analyst-agent/blob/main/docs/benchmark.md" },
      { label: "Recruiter guide", href: repo + "ai-data-analyst-agent/blob/main/docs/recruiter-guide.md" },
      { label: "Real-data challenge and design trade-offs", href: "https://github.com/Zephyrex21/wolfpixel-portfolio/blob/main/docs/engineering-notes.md#why-a-numerical-verifier-is-not-an-intent-verifier" },
    ],
  },
  "agentic-rag-assistant": {
    tracks: ["AI / ML", "Data science", "Software engineering"],
    evidence: "544 automated tests passed",
    qualifier: "Dec 27 CI: 381 backend + 163 frontend tests; six additional browser scenarios.",
    problem: "Vector similarity alone can miss relevant passages, and answers without precise citations are difficult to trust.",
    solution: "Use bounded adaptive tool calls with hybrid vector and lexical retrieval, reciprocal rank fusion, reranking, citation mapping and background verification. Expose retrieved evidence, timings and tool calls in the UI.",
    architecture: ["Question + scope", "Hybrid retrieval", "Rank + synthesize", "Citations + verify"],
    tradeOff: "Offline lexical coverage was 32/34 answerable cases; it is not a measured production RAG accuracy rate. Phase 38 also adds cooperative verification deadlines and conservative numeric contradiction/cache-intent checks, not general entailment. Live provider availability and retrieval quality remain dependencies.",
    links: [
      { label: "Engineering case study", href: repo + "agentic-rag-assistant/blob/main/docs/engineering-case-study.md" },
      { label: "Release evidence", href: repo + "agentic-rag-assistant/blob/main/docs/release-evidence.md" },
      { label: "Grounding and cache design trade-offs", href: "https://github.com/Zephyrex21/wolfpixel-portfolio/blob/main/docs/engineering-notes.md#grounded-retrieval-evidence-before-fluency" },
    ],
  },
  "echo-ai-portfolio": {
    tracks: ["AI / ML", "Software engineering"],
    evidence: "108 API and evidence tests passed",
    qualifier: "Dec 26 CI; 24 reviewed project records and browser checks.",
    problem: "A résumé alone makes it difficult for recruiters to connect job requirements to technical evidence.",
    solution: "Rank reviewed portfolio records using entity and concept matching, optionally generate an evidence-linked answer, and validate record IDs and numerical claims before streaming. Offer role mapping and guided recruiter paths.",
    architecture: ["Recruiter question", "Evidence retrieval", "Grounded response", "Source links"],
    tradeOff: "The vocabulary is curated; model claims and unseen skills are not guaranteed. Unsupported claims require human review, and provider errors fall back to curated text.",
    links: [
      { label: "Evidence architecture & limits", href: repo + "echo-ai-portfolio/blob/main/README.md" },
      { label: "Verification workflow", href: repo + "echo-ai-portfolio/actions/workflows/verify.yml" },
    ],
  },
  "chatsite-ai": {
    tracks: ["AI / ML", "Software engineering"],
    evidence: "374 unit and integration tests passed",
    qualifier: "Dec 18 CI: 17 browser scenarios passed; one skipped.",
    problem: "Website question answering needs relevant source context without giving arbitrary URLs unchecked network access.",
    solution: "Validate URLs and redirects, scrape public content, select relevant passages, stream cited answers and persist authorized chat history. Add caching, rate limits and explicit regression tests for security and sign-in.",
    architecture: ["Public URL", "Validated scrape", "Passage retrieval", "Cited chat"],
    tradeOff: "Mocked provider tests do not demonstrate live scraping or answer quality. Full live end-to-end tests require configured external APIs.",
    links: [{ label: "Case study & testing trade-offs", href: repo + "chatsite-ai/blob/main/docs/case-study.md" }],
  },
  "cryptex-file-sharing": {
    tracks: ["Software engineering"],
    evidence: "592 unit and regression tests passed",
    qualifier: "Dec 22 CI: 151 E2E checks and three browser engines also passed.",
    problem: "Accountless sharing needs a clear boundary between recipients, creators and storage operators.",
    solution: "Encrypt new file content and metadata before upload, put the decryption key in the link fragment, store ciphertext separately from metadata and use independently scoped management credentials.",
    architecture: ["Browser encryption", "Ciphertext upload", "Token-gated storage", "Local decryption"],
    tradeOff: "Legacy files and operational metadata are not all encrypted. A lost encryption key is unrecoverable, and the browser must trust the JavaScript deployment.",
    links: [
      { label: "Security model", href: repo + "cryptex-file-sharing/blob/main/SECURITY.md" },
      { label: "Operational limitations", href: repo + "cryptex-file-sharing" },
    ],
  },
  "relay-download-manager": {
    tracks: ["Software engineering"],
    evidence: "9.4.1 Hyperion stable release",
    qualifier: "Jan 1 branding-only update; Windows x64/x86/native ARM64 and Companion 2.0.",
    problem: "Large downloads need recoverable transfers and browser integration without abandoning a user's fallback download.",
    solution: "Use Hyperion parallel range transfers and verify saved blocks on resume, with standard-engine fallback, persistent queues and opt-in Chromium Companion native messaging. Eligible authorized unencrypted HLS/DASH VOD is supported.",
    architecture: ["Download request", "Queue + engine", "Recoverable blocks", "Verified output"],
    tradeOff: "Speed depends on the server and range support; no competitor advantage is established. Installers are unsigned. Physical Windows display scaling, Narrator and mounted low-storage recovery remain deferred.",
    links: [
      { label: "Release validation & upgrade guide", href: repo + "relay-download-manager/blob/main/docs/9.4.1.md" },
      { label: "Windows x64/x86 package validation", href: repo + "relay-download-manager/actions/runs/53164596900" },
      { label: "Native ARM64 package validation", href: repo + "relay-download-manager/actions/runs/53164596989" },
      { label: "Recoverability and benchmark trade-offs", href: "https://github.com/Zephyrex21/wolfpixel-portfolio/blob/main/docs/engineering-notes.md#recoverability-is-more-valuable-than-connection-count" },
    ],
  },
};

export function projectEvidence(codeLink: string): CaseStudy | undefined {
  return caseStudies[codeLink.split("/").filter(Boolean).pop() ?? ""];
}
