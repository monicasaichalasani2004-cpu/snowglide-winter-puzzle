# Presentation plan — 23 minutes, 1080p

Use this as a rehearsal guide, not as evidence of a recorded video. Proposal roster: Monica Sai Chalasani and Thirunavukkarasu Palaniappa; CSC 6370 graduate track. Verify actual speaker enrollment and contributions. Assign each segment to the member who actually performed the corresponding work. All members appear on camera and speak. For graduate-only title: `Project3_Snowglide_CSC6370`; mixed: `Project3_Snowglide_CSC4370_6370`. Replace Snowglide with approved team name if different. Show actual Codd app and VS Code, not just these notes.

| Planned time | Question | Speaking points / actual proof to show |
|---|---|---|
| 0:00–1:20 | Intro | Problem, version, track, actual roster, architecture and goals. |
| 1:20–2:40 | CQ7-G | Trace proposal to issues and actual plan versus work; discuss DB dependency and capacity. Bring genuine review artifacts. |
| 2:40–3:50 | CQ9-G | Actual handoff, review and knowledge sharing; explain why commit counts alone are misleading. |
| 3:50–5:15 | CQ5-G | Show keyboard focus surviving render by tile identity, status and reduced motion; compare index-based focus. Test at least one move. |
| 5:15–6:35 | CQ6-G | 390/1440, 4×4/10×10; compare grid versus fixed sizing with recorded widths; explain small-tile tradeoff. |
| 6:35–8:15 | CQ1-G | `slide`, legal neighbors, exact fixture, wrap counterexample; compare adjacency check costs using benchmark. Legal chains guarantee reversibility. |
| 8:15–9:45 | CQ10-G | Three actual completed unassisted 4×4 runs, calculate recommendation; abandon fourth, confirm unchanged. Compare server authoritative state vs optimistic state. |
| 9:45–11:25 | CQ2-G, D1 | Show actual request id/revision/index, PHP ownership and transition, response board, final move and leaderboard refresh. Repeat same request or throttle. |
| 11:25–13:00 | CQ3-G | Show schema, real Codd CLI fresh read, `EXPLAIN` with and without history index, transaction and dataset limits. |
| 13:00–14:25 | CQ4-G, D4 | Reject malformed/unauthorized/stale request; verify row and magic unchanged; show two-client convergence and app-only 503/recovery. |
| 14:25–16:10 | Graduate features | Complete earned gift/share/readback, resource choice/exhaustion, story branch/resume, palette conflict, friendship/collaboration, predictive error comparison. |
| 16:10–17:40 | CQ8-G, D2 | Show your actual introduced bug, meaningful Git diff/review, root cause, fail/pass regression, safe rollback and scope limitation. |
| 17:40–19:10 | D3 | Show repeatable measured adjacency scan vs candidate arithmetic; or latency of server-owned vs alternative. Explain accepted cost and revisit condition. |
| 19:10–20:25 | D5 | Fragility: JSON full board write + polling; staged delta/version refactor, dual-read validation, rollback feature flag; measure bytes/latency and require no integrity regression. |
| 20:25–22:00 | CQ11-G | Show README, CLI, actual commit, setup verification, limitations and next verification. |
| 22:00–23:00 | Close | Summarize actual verified results, unresolved issues, final links and member contributions. |

## Suggested defense explanations (adapt to observed results)

Q1: The invariant is a permutation of 0 through n²−1 and a reachable goal. `slide()` only swaps adjacent tiles with zero, preserving both. A chain is a sequence of these swaps, and reversing indices recovers the goal. Candidate generation still locates the blank in O(n²); the four candidate checks avoid scanning every position again. The local benchmark is not a network latency benchmark.

Q2: `lock()` ignores a second UI action while a request is pending. `revision` and a row lock reject duplicate/stale requests even if client-side guarding is bypassed. Polling only adopts newer revision for the same run; timed-out requests may have committed, so refresh before retrying. Test an actual replay.

Q3: Password hashes, profiles/preferences, runs and puzzle configurations have distinct owners. Completion, reward and event are in a transaction. `history(user_id,status,id)` targets recent completed runs. Show actual EXPLAIN and counts; small synthetic Codd datasets do not imply production performance.

Q4: Do not trust client scores or owner IDs. The server authenticates a session, checks CSRF and ownership, validates types/ranges, checks revision and legal adjacency, then updates within a transaction. A failed request does not change accepted state. Remaining limitations include brute-force rate limits, no external audit and possible lock deadlocks.

Q5: Replacing a dynamic board loses focus unless explicitly restored. The render saves active tile value and refocuses that tile, rather than a cell index (which may now contain a different tile). The status region describes results. Manual screen reader testing is still needed.

Q6: Grid distributes cells across available space. Fixed-size tiles would overflow at 10×10 on narrow screens; adaptive fractions prevent page-wide overflow but targets become small. Show actual browser widths and reduced-motion behavior. No claim of universal touch accessibility.

Q7/Q8/Q9: Use real issue, commit, review and handoff. Never invent an earlier sprint, teammate role, or fixed bug. The draft journal identifies actual local tests and unverified tasks. Describe actual work completed after adopting this draft.

Q10: Server ownership costs one request per move but prevents forged totals and aligns shared clients. Client optimism would improve perceived latency but require rollback and conflict reconciliation. Show actual measured request duration and revision replay. Use the three-completion/abandon anchor, not synthetic records presented as real.

Q11: Codd requires course-assigned DB config, mysqli/mysqlnd/mbstring, correct path and schema. The local test environment had no DB driver. Deployment verification and final revision are necessary; test a clean clone and compare actual results before claiming reproducibility.

D1–D5 are separately scored: show code, real runtime evidence, comparison, and limits; cover all five even when integrated with other answers. For D5, start with instrumentation, add optional event delta format, compare replay to snapshot, then switch by flag with rollback to current full snapshots. Keep revision and transaction integrity tests passing; measure median response bytes and p95 latency on identical recorded traces.

## Final answer index (fill actual values after recording)
Copy each of the 16 IDs into an index with columns: speaker, course level, contribution, question ID, exact source revision/location, evidence path, actual timestamp. Planned timestamps above are not final timestamps. Confirm every student spoke and covered a question tied to their actual contribution.
