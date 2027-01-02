export type ArchitectureNode = { title: string; detail: string; kind: "client" | "service" | "data" | "compute" | "output" | "security" };
export type ArchitectureLayer = { title: string; nodes: ArchitectureNode[]; next?: string };
export type ProjectArchitecture = { layers: ArchitectureLayer[]; note: string; source: string };
const node = (title: string, detail: string, kind: ArchitectureNode["kind"]): ArchitectureNode => ({title,detail,kind});
const repo = "https://github.com/Zephyrex21/";

// Logical component/data-flow views condensed from each project's own documentation.
// A layer groups related components, rather than claiming a single physical deployment.
export const projectArchitectures: Record<string, ProjectArchitecture> = {
  "ai-data-analyst-agent": {
    layers: [
      {title:"Browser input",nodes:[node("Data parser","CSV, Excel, JSON → schema","client"),node("Question & context","Natural-language query","client")],next:"Schema + intent"},
      {title:"Planning & routing",nodes:[node("Local grammar","Supported deterministic plans","compute"),node("Vercel query API","LLM fallback / engine routing","service"),node("Validation","Plan → SQL or validated code","security")],next:"Validated execution"},
      {title:"Local computation",nodes:[node("DuckDB-WASM","SQL over browser data","compute"),node("Pyodide worker","Python / pandas","compute"),node("Independent JS check","Structured-plan verification","security")],next:"Results + checks"},
      {title:"Result interface",nodes:[node("Verification gate","Compare supported plan results","security"),node("Interactive output","Charts, tables, metrics, export","output")]},
    ],
    note:"Cache hits can skip planning. Structured SQL is compared against an independent JavaScript calculation; Python and free-form SQL do not have the same verification guarantee. Mismatches block the checked result.",
    source:repo+"ai-data-analyst-agent#architecture",
  },
  "agentic-rag-assistant": {
    layers:[
      {title:"Workspace",nodes:[node("React / Vite","Question + authorized document scope","client"),node("Express API","Verified cache / bounded planner","service")],next:"Search tools / fallback"},
      {title:"Hybrid retrieval",nodes:[node("Pinecone","Vector retrieval · Jina embeddings","data"),node("Supabase Postgres","Full-text search and metadata","data"),node("Calculator","Grounded arithmetic, when needed","compute")],next:"Candidates + evidence"},
      {title:"Ranking & generation",nodes:[node("Evidence processing","RRF, dedup, reranking, token budget","compute"),node("Groq","Streamed grounded generation","service"),node("NVIDIA NIM","Optional pre-answer fallback","service")],next:"SSE answer + citations"},
      {title:"Workspace output",nodes:[node("Cited answer","Evidence and pipeline trace","output"),node("Background verifier","Flags unsupported claims for review","security")]},
    ],
    note:"Verified cache hits bypass retrieval and generation. A deterministic retrieval fallback handles planner failure. NVIDIA is optional, with a production licensing gate.",
    source:repo+"agentic-rag-assistant/blob/main/docs/architecture.md",
  },
  "echo-ai-portfolio": {
    layers:[
      {title:"Recruiter interface",nodes:[node("React workspace","Chat, role mapping, optional voice","client"),node("Browser state","Opt-in saved conversations","data")],next:"Question + session context"},
      {title:"API & retrieval",nodes:[node("FastAPI · Render","Request handling and limits","service"),node("Evidence matcher","Keywords, entities, semantic concepts","compute"),node("Approved records","Reviewed project evidence","data")],next:"Ranked evidence"},
      {title:"Response synthesis",nodes:[node("Groq / curated text","Optional model synthesis or fallback","service"),node("Claim / record validation","Check IDs and numerical claims","security")],next:"Evidence-linked stream"},
      {title:"Recruiter output",nodes:[node("Sourced answer","Project records and source links","output"),node("Role & requirement map","Evidence and open questions","output")]},
    ],
    note:"The synthesis path is optional; provider failure can fall back to curated text. ECHO does not rank candidates or make hiring decisions.",
    source:repo+"echo-ai-portfolio/blob/main/DESIGN.md",
  },
  "chatsite-ai": {
    layers:[
      {title:"Client",nodes:[node("Next.js UI","Website URL + chat question","client"),node("Auth.js","JWT sessions; GitHub / Google OAuth","security")],next:"HTTPS API request"},
      {title:"Next.js server",nodes:[node("Route handlers","Request parsing + per-route auth","service"),node("Service layer","URL validation, scrape-or-cache, chat","security")],next:"Service integrations"},
      {title:"Data & providers",nodes:[node("Firecrawl","Public website extraction","service"),node("Upstash Redis","Caching and rate limits","data"),node("Prisma / PostgreSQL","Sessions and chat history","data"),node("Gemini","Grounded prompt generation","compute")],next:"Stream + persistence"},
      {title:"Client response",nodes:[node("Cited chat","Streamed response and source context","output"),node("Saved conversations","Authorized history access","output")]},
    ],
    note:"Services call the integration and repository layers as needed; they do not all execute in sequence. URL/redirect validation protects the scraping boundary.",
    source:repo+"chatsite-ai/blob/main/docs/architecture.md",
  },
  "cryptex-file-sharing": {
    layers:[
      {title:"Browser trust boundary",nodes:[node("Creator · Web Crypto","Encrypt file + metadata; generate AES key","security"),node("Recipient browser","Read token + fragment key","client")],next:"Ciphertext / scoped tokens"},
      {title:"Express API",nodes:[node("Access mediation","Token and ownership checks","security"),node("Deletion-only API","Separate moderation credential","service")],next:"Signed reads / writes"},
      {title:"Storage services",nodes:[node("MongoDB","Metadata + hashed management credentials","data"),node("Supabase Storage","Encrypted objects in private bucket","data")],next:"Ciphertext via API"},
      {title:"Recipient browser",nodes:[node("Local decryption","Fragment key stays in browser","security"),node("File output","Decrypted locally","output")]},
    ],
    note:"The key is in the URL fragment, never sent over HTTP. Creator management keys and deletion-only moderation are distinct from recipient read tokens. Legacy plaintext remains a limitation.",
    source:repo+"cryptex-file-sharing#architecture",
  },
  "relay-download-manager": {
    layers:[
      {title:"Download sources",nodes:[node("Chromium Companion","Opt-in browser capture / handoff","client"),node("Desktop request","Manual direct-download input","client")],next:"Native messaging / request"},
      {title:"Windows desktop",nodes:[node("Native messaging host","Local bridge to Relay","service"),node("Queue & scheduler","Prioritize jobs and saved resume state","compute")],next:"Scheduled transfer"},
      {title:"Transfer engine",nodes:[node("Hyperion range workers","Verified saved blocks; standard-engine fallback","compute"),node("Local library","Queue, history, compatible saved parts","data")],next:"Assemble completed file"},
      {title:"Delivery & recovery",nodes:[node("Destination file","Completed Windows download","output"),node("Browser fallback","Recoverable browser copy / handback","client")]},
    ],
    note:"Direct desktop requests bypass Companion. Range support is server-dependent; Companion retains a recoverable browser copy during handoff. Eligible authorized unencrypted HLS/DASH VOD is supported; protected streams are excluded.",
    source:repo+"relay-download-manager/blob/main/docs/9.4.1.md",
  },
};

export function architectureFor(codeLink: string): ProjectArchitecture | undefined {
  return projectArchitectures[codeLink.split("/").filter(Boolean).pop() ?? ""];
}
