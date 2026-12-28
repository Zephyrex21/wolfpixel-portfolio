import type { projectItem, miniProjectItem } from "../utils/constants";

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
    "title": "CRYPTEX",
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
      "dark": "/screenshots/cryptex-dark.webp",
      "light": "/screenshots/cryptex-light.webp"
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
    "image": { "dark": "/screenshots/relay-active.png", "light": "/screenshots/relay-active.png" },
    "gradientFrom": "#272727",
    "gradientTo": "#111111",
    "status": "completed",
    "projectType": "personal"
  }
];

export const moreProjects: miniProjectItem[] = [
{
  "title": "Urban Heat Mitigation",
  "description": "ISRO hackathon submission exploring urban cooling strategies with explainable machine learning.",
  "stack": "Python · XGBoost · SHAP · React",
  "link": "https://urban-heat-mitigation-mu.vercel.app",
  "codeLink": "https://github.com/Zephyrex21/urban-heat-mitigation"
},
{
  "title": "PulseLab",
  "description": "Academic rough-set and fuzzy-logic ECG and cardiorespiratory research prototype with patient-disjoint evaluation.",
  "stack": "Python · WFDB · scikit-learn",
  "link": "https://github.com/Zephyrex21/pulselab-rough-fuzzy-ecg",
  "codeLink": "https://github.com/Zephyrex21/pulselab-rough-fuzzy-ecg"
},
{
  "title": "Mind Forge",
  "description": "AI-assisted wellness journaling, mood tracking, guided conversations and daily check-ins.",
  "stack": "React · Node.js · MongoDB · Gemini",
  "link": "https://mind-forge-iota-ashy.vercel.app",
  "codeLink": "https://github.com/Zephyrex21/mind-forge"
},
  {
    title: "GitHub Contribution Radar",
    description:
      "AI-powered GitHub contribution discovery platform with OAuth login, a Gemini issue summarizer, and CSV export.",
    stack: "React · TanStack Query · Gemini",
    link: "https://github-contribution-radar.vercel.app",
    codeLink: "https://github.com/Zephyrex21/github-contribution-radar",
  },
  {
    title: "Automata Lab",
    description:
      "Interactive NFA/DFA simulator with live model-conversion visualizations, built to make TAFL concepts click instantly.",
    stack: "HTML · JS Canvas",
    link: "https://automata-lab.netlify.app",
    codeLink: "https://github.com/Zephyrex21/automata-visualizer",
  },
  {
    title: "CFG Studio",
    description:
      "Context-free grammar visualizer with Earley parsing and a live parse-tree view for every derivation step.",
    stack: "HTML · JavaScript",
    link: "https://cfg-studio.netlify.app",
    codeLink: "https://github.com/Zephyrex21/cfg-studio",
  },
  {
    title: "Roséa",
    description:
      "Interactive luxury product film — a 240-frame scroll-scrubbed canvas hero driven entirely by GSAP ScrollTrigger.",
    stack: "React · TypeScript · GSAP · MongoDB",
    link: "https://rosea-product-landing.vercel.app",
    codeLink: "https://github.com/Zephyrex21/rosea-product-landing",
  },
  {
    title: "CSP Playground",
    description:
      "Backtracking search visualizer for Sudoku, N-Queens, and graph coloring, animating every step of the search.",
    stack: "HTML · JavaScript",
    link: "https://github.com/Zephyrex21/csp-playground",
    codeLink: "https://github.com/Zephyrex21/csp-playground",
  },
  {
    title: "Smart City Fuzzy Platform",
    description:
      "Compares Mamdani, Sugeno, and Tsukamoto fuzzy inference models side-by-side across six Smart City applications.",
    stack: "FastAPI · React · Recharts",
    link: "https://smart-city-fuzzy-platform.vercel.app",
    codeLink: "https://github.com/Zephyrex21/smart-city-fuzzy-platform",
  },
];


export const showcasedProjectCount = flagshipProjects.length + moreProjects.length;
