import type { projectItem } from "../utils/constants";
import { projectCollections } from "./projectCollections.ts";

// Curated from the current project repositories (December 2026).
export const flagshipProjects: projectItem[] = [
  {
    "title": "AI Data Analyst Agent",
    "description": "Natural-language analysis of CSV, Excel and JSON with structured plans, deterministic SQL, independent numerical verification and browser-side execution. Published benchmarks distinguish local numerical checks from live AI accuracy.",
    "tech": [
      "React",
      "TypeScript",
      "DuckDB-WASM",
      "Pyodide",
      "LLM"
    ],
    "link": "https://ai-data-analyst-agent-one.vercel.app",
    "codeLink": "https://github.com/Zephyrex21/ai-data-analyst-agent",
    "image": {
      "dark": "/screenshots/ai-data-analyst-current-dark.webp",
      "light": "/screenshots/ai-data-analyst-current-light.webp"
    },
    "gradientFrom": "#272727",
    "gradientTo": "#111111",
    "status": "completed",
    "projectType": "personal"
  },
  {
    "title": "Agentic Knowledge Engine",
    "description": "Hybrid retrieval, LLM reranking and source-grounded answers with verifiable citations, connecting a React interface to a retrieval pipeline.",
    "tech": [
      "Node.js",
      "Express",
      "React",
      "Groq",
      "Jina AI",
      "Pinecone",
      "Supabase"
    ],
    "link": "https://agentic-rag-assistant-seven.vercel.app",
    "codeLink": "https://github.com/Zephyrex21/agentic-rag-assistant",
    "image": {
      "dark": "/screenshots/rag-assistant-current-dark.webp",
      "light": "/screenshots/rag-assistant-current-light.webp"
    },
    "gradientFrom": "#272727",
    "gradientTo": "#111111",
    "status": "completed",
    "projectType": "personal"
  },
  {
    "title": "ECHO — AI Portfolio",
    "description": "An evidence-grounded conversational portfolio with project exploration, voice interaction, recruiter reading paths and job-to-project evidence mapping.",
    "tech": [
      "React",
      "TypeScript",
      "LLM",
      "RAG"
    ],
    "link": "https://echo-ai-portfolio.vercel.app",
    "codeLink": "https://github.com/Zephyrex21/echo-ai-portfolio",
    "image": { "dark": "/screenshots/echo-current-dark.webp", "light": "/screenshots/echo-current-light.webp" },
    "gradientFrom": "#272727",
    "gradientTo": "#111111",
    "status": "completed",
    "projectType": "personal"
  },
  {
    "title": "ChatSite AI",
    "description": "Ask questions about a website, inspect cited sources and use a persistent chat workspace. Includes SSRF defenses, automated tests and documented engineering decisions.",
    "tech": [
      "Next.js",
      "TypeScript",
      "Prisma",
      "PostgreSQL",
      "Redis",
      "Gemini"
    ],
    "link": "https://chatsite-ai-indol.vercel.app",
    "codeLink": "https://github.com/Zephyrex21/chatsite-ai",
    "image": { "dark": "/screenshots/chatsite-current-dark.webp", "light": "/screenshots/chatsite-current-light.webp" },
    "gradientFrom": "#272727",
    "gradientTo": "#111111",
    "status": "completed",
    "projectType": "personal"
  },
  {
    "title": "Cryptex File Sharing",
    "description": "Accountless file sharing with browser-side AES-256-GCM encryption for new uploads, separate read and management capabilities, expiry and optional deletion-only moderation.",
    "tech": [
      "Node.js",
      "Express",
      "MongoDB",
      "Supabase",
      "Web Crypto"
    ],
    "link": "https://cryptex-file-sharing-9243.onrender.com",
    "codeLink": "https://github.com/Zephyrex21/cryptex-file-sharing",
    "image": {
      "dark": "/screenshots/cryptex-hero-dark.webp",
      "light": "/screenshots/cryptex-hero-light.webp"
    },
    "gradientFrom": "#272727",
    "gradientTo": "#111111",
    "status": "completed",
    "projectType": "personal"
  },
  {
    "title": "Relay Download Manager",
    "description": "Windows download manager with parallel transfers, queue scheduling, pause/resume, file organization and optional Chromium Companion integration.",
    "tech": [
      "C#",
      ".NET Framework",
      "Windows",
      "Browser Extension"
    ],
    "link": "https://relay-download-manager.vercel.app",
    "codeLink": "https://github.com/Zephyrex21/relay-download-manager",
    "image": { "dark": "/screenshots/relay-hero-dark.webp", "light": "/screenshots/relay-hero-light.webp" },
    "gradientFrom": "#272727",
    "gradientTo": "#111111",
    "status": "completed",
    "projectType": "personal"
  }
];

export const showcasedProjectCount = flagshipProjects.length + projectCollections.reduce((sum, group) => sum + group.ids.length, 0);
