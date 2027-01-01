import type { toolItem } from "../utils/constants";
export type DeveloperTool = toolItem & { title: string; stack: string[]; capabilities: string[]; usage: string; limitation: string; live?: string };

const repo = "https://github.com/Zephyrex21/";
export const developerTools: DeveloperTool[] = [
  {
    name:"context-engineering-toolkit", title:"Context Intelligence Studio",
    description:"Context selection, compression, summarization and evaluation for LLM workflows; includes local embeddings, Docker, OpenAPI and automated tests.",
    link:repo+"context-engineering-toolkit", live:"https://context-engineering-toolkit-xi.vercel.app/#studio",
    stack:["React", "Node.js", "Express", "CLI", "MCP", "OpenAPI"],
    capabilities:["Rank source chunks and pack evidence into a selected token budget.","Inspect source provenance, retained spans and omitted chunks.","Use the local CLI, JavaScript/Python SDKs, HTTP API or MCP server."],
    usage:"Import sources and a query in the Studio, or run the local optimizer through the repository CLI. The core lexical optimizer does not require an LLM key.",
    limitation:"The evaluation measures budget and evidence retention; it does not establish answer correctness or superiority over BM25. Optional model comparison uses a provider key.",
  },
  {
    name:"dev-tools-suite", title:"SYNTRA",
    description:"160 browser-based tools across 15 categories, including JSON, cryptography, image processing and developer workflows. No application backend.",
    link:repo+"dev-tools-suite", live:"https://dev-tools-suite-xi.vercel.app/",
    stack:["React", "TypeScript", "Vite", "Tailwind CSS", "Web Crypto"],
    capabilities:["Format, validate, diff and convert JSON and other data formats.","Perform encoding, JWT operations, hashing and browser-native cryptography.","Process files and images locally; find tools through a command palette."],
    usage:"Open the browser workspace and choose a utility. No account or required API key is needed.",
    limitation:"Tools process data locally, except explicit user-initiated network requests in the API playground. Verify sensitive crypto workflows before production use.",
  },
  {
    name:"claude-leetcode-helper", title:"Claude LeetCode Helper",
    description:"A Claude Skill that guides LeetCode practice with optimized, well-explained C++ solutions.",
    link:repo+"claude-leetcode-helper",
    stack:["Claude Skills", "C++", "STL", "Markdown"],
    capabilities:["Start with a hint and brute-force approach before optimization.","Explain algorithm choices, STL containers, dry runs and complexity.","Cover C++ pitfalls, edge cases, interview tips and related problems."],
    usage:"Download the skill from the repository releases and follow the documented installation steps in Claude.",
    limitation:"Generated solutions require testing and review; the skill is a study aid, not a guarantee of accepted submissions.",
  },
  {
    name:"cors-toolkit", title:"AllowOrigin",
    description:"A focused debugging tool for diagnosing and fixing CORS errors during API development.",
    link:repo+"cors-toolkit", live:"https://alloworigin.dev",
    stack:["React", "Vite", "Framer Motion", "Browser Fetch API"],
    capabilities:["Parse browser CORS errors and suggest framework-specific fixes.","Predict preflight checks and audit headers or credential conflicts.","Use live testing, multi-origin configs and cURL conversion."],
    usage:"Paste a browser console error, choose your server framework and inspect the suggested fix before testing your server.",
    limitation:"Diagnosis and config generation are client-side. Live Test explicitly sends a request to your chosen endpoint; it cannot override server CORS policy.",
  },
];
