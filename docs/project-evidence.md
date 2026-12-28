# Project evidence review — 28 Dec 2026

The portfolio presents dated evidence snapshots, not live health badges or independent certifications. The six featured project landing URLs returned HTTP 200 during the review. That confirms reachability, not functional end-to-end completion.

| Project | Source snapshot | Evidence |
|---|---|---|
| AI Data Analyst Agent | [CI 50847807495](https://github.com/Zephyrex21/ai-data-analyst-agent/actions/runs/50847807495), [benchmark at 3c612a3](https://github.com/Zephyrex21/ai-data-analyst-agent/blob/3c612a3b550ce9f5d091f1a2ff9f61dfc43da7fc/docs/benchmark.md) | 397 tests passed; bounded local benchmark 116/116; live retest 5/8, 3 HTTP 502. CI browser install failed on unsupported Ubuntu 26.04, so the browser step was skipped. |
| Agentic Knowledge Engine | [CI 52138879471](https://github.com/Zephyrex21/agentic-rag-assistant/actions/runs/52138879471) | 381 backend + 163 frontend tests passed, 6 mocked browser scenarios passed. Older lexical baseline 32/34 complete fact coverage; not production RAG accuracy. |
| ECHO | [CI 51907039822](https://github.com/Zephyrex21/echo-ai-portfolio/actions/runs/51907039822) | 108 API/evidence tests; browser flows passed; 24 documented project records. |
| ChatSite AI | [CI 50251527183](https://github.com/Zephyrex21/chatsite-ai/actions/runs/50251527183) | 374 unit/integration tests passed, 5 skipped; 17 browser tests passed, 1 skipped. |
| CRYPTEX | [CI 50956523626](https://github.com/Zephyrex21/cryptex-file-sharing/actions/runs/50956523626) | 592 Node 24 tests and 151 isolated E2E checks passed; Chromium, Firefox and WebKit jobs passed. |
| Relay | [release v9.2.0](https://github.com/Zephyrex21/relay-download-manager/releases/tag/v9.2.0), [Windows CI 52234939842](https://github.com/Zephyrex21/relay-download-manager/actions/runs/52234939842) | Windows build and validation passed; original publishing job failed but the release API independently returned a published non-draft, non-prerelease tag and four assets. |

Relay public [release API](https://api.github.com/repos/Zephyrex21/relay-download-manager/releases/tags/v9.2.0) snapshot, 28 Dec: x64 setup 3 downloads, x86 setup 3, Companion ZIP 5, checksum manifest 4. These are asset transfers, not unique users or active installs, and may include developer/testing traffic.

## Maintaining evidence

- Update `src/data/projectValidation.ts` and the concise summary in `src/data/caseStudies.ts` when new results are published; update the review date **only** after reconfirming source and scope. Prefer immutable commits, release tags and specific CI runs.
- Record benchmark conditions, denominators, failures and skipped tests. Distinguish synthetic inputs, public real datasets, mocked tests, controlled live runs and independent feedback.
- The downloadable demo fixtures under `public/demo/` are explicitly synthetic. Walkthrough steps state expected behavior, not a claim that the full live flow was rerun. Never use private documents or personal data.
- Add user counts, time savings, testimonials or external case studies only when measured and authorized. Avoid inferring them from downloads or stars.
- Keep metric claims and guided demos in project-detail dialogs, not in the card grid.
