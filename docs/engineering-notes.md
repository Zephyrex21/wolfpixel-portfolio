# Engineering notes — flagship projects

Source-linked technical articles for readers evaluating implementation choices. These are explanations of the documented designs, not claims of independent adoption, human testing, or general accuracy.

## Why a numerical verifier is not an intent verifier

[AI Data Analyst Agent](https://github.com/Zephyrex21/ai-data-analyst-agent) uses a constrained plan, actual DuckDB-WASM execution, and a separate JavaScript calculation. A language model can misread “average” as “sum”; even if SQL and JavaScript agree on the wrong plan, the result does not answer the original question. The numerical verification boundary therefore needs schema binding, ambiguity handling, reference answers, and clear unsupported paths.

The January 2 fixed challenge uses 12 explicit questions, eight more natural-language or unsupported-capability questions, and four unanswerable questions on existing public Iris and Wine data. The actual local route returned 12/12 correct explicit queries, 0/8 correct challenge queries (all unsupported), and 4/4 safe local declines. There were no live provider calls. The correct share of all 20 answerable questions was 60%; local decline does not prove the full app will abstain. The finding is actionable: improve semantic interpretation and coverage while retaining a held-out evaluation rather than optimizing these questions and reporting new general accuracy.

[Raw report, exact source commit](https://github.com/Zephyrex21/ai-data-analyst-agent/blob/7b8056aaa46f1f0be9f3d6cebf431d44d77c2718/docs/benchmark-results/2027-01-02-real-data-challenge.json) · [CI execution](https://github.com/Zephyrex21/ai-data-analyst-agent/actions/runs/53300331883) · [Earlier benchmark and limitations](https://github.com/Zephyrex21/ai-data-analyst-agent/blob/main/docs/benchmark.md)

## Grounded retrieval: evidence before fluency

[Agentic Knowledge Engine](https://github.com/Zephyrex21/agentic-rag-assistant) combines dense and lexical retrieval. Exact identifiers often favor lexical matching; semantic queries benefit from embeddings. Reciprocal rank fusion combines rankings without equating raw scores. A bounded planner and candidate budgets manage cost. A citation is useful only when its passage supports the claim.

Phase 38 adds conservative numeric contradiction detection, cache intent checks, and a cooperative deadline for background verification. A cancellation does not forcibly interrupt an already in-flight provider call. Numeric contradiction checks compare matching phrases and units; they cannot establish general entailment. Conservative cache misses may add retrieval work, trading latency for fewer mismatched answers. The reported 32/34 offline lexical coverage is not live RAG accuracy. Next gate: externally authored corpus questions, measured citation correctness and explicit abstentions.

[Phase 38 evidence](https://github.com/Zephyrex21/agentic-rag-assistant/blob/820344c45bfce33f26142928faef4c9c96295dff/docs/phase-38-reliability-grounding.md) · [Release evaluation](https://github.com/Zephyrex21/agentic-rag-assistant/blob/main/docs/release-evidence.md)

## Recoverability is more valuable than connection count

[Relay Download Manager](https://github.com/Zephyrex21/relay-download-manager) schedules eligible range transfers, saves compatible blocks and verifies them before resuming. Parallelism cannot guarantee faster downloads: server policies, latency, resource pressure and range support determine the result. The standard engine remains available as a fallback. Companion's optional browser handoff retains a recoverable browser copy, allowing the user to return to the browser rather than losing a transfer.

The published baseline and prototype loopback results showed overlapping elapsed-time ranges and higher CPU for some parallel paths. A controlled slow-range experiment improved median time under that specific simulated condition, with more requests. Those data are not general WAN or competitor rankings. Version 9.4.1 is a branding-only stable update, with x64/x86 and native ARM64 package validation; physical Windows display scaling, Narrator and mounted low-storage recovery remain deferred.

[Release validation](https://github.com/Zephyrex21/relay-download-manager/blob/main/docs/9.4.1.md) · [Measured benchmark history](https://github.com/Zephyrex21/relay-download-manager/blob/main/BENCHMARKS.md)

## Independent review

Try a guided demo and follow the [feedback protocol](independent-feedback.md). These notes are maintained as source-based engineering explanations and do not substitute for a technical interview, independent verification or an external security review.
