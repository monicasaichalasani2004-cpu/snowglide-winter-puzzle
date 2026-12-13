# Feature-to-evidence matrix

All rows are draft implementation mappings, **not claimed rubric credit**. Actual implementer/commit must be added by the students after review and independent work; the initial draft was AI-assisted. Local test status is recorded separately from Codd verification. Every row needs a real trigger, readback, failure, test evidence and attribution.

| ID / feature | Trigger → authoritative state / readback | Failure / test | Source / evidence to collect |
|---|---|---|---|
| A1 image modes | Select scene → new run mode → rendered SVG slices | Switch mode, verify tile image and numbering | index.html, app.js render, SVGs; screenshots on Codd pending |
| A2 responsive | Resize to 390/1440 → CSS grid layout | All five sizes at both widths, no overflow | style.css; local browser fixture PASS |
| A3 accessibility | Focus movable tile and Enter → board/announced status | Illegal move unchanged; reduced motion | app.js render, CSS; local fixture PASS; manual AT review pending |
| A4 feedback | Start music, move, solve, stop → audio context and run status | Reload silent, reduced motion, stop while playing | app.js schedule/celebrate; manual evidence pending |
| B1 legal transitions | Adjacent click → server board/revision/moves | Nonadjacent and wrap rejected | logic.js/logic.php slide; local PASS; Codd API pending |
| B2 shuffle/reset | New puzzle → legal row/column chain; reset → initial board | Reverse path reaches goal; no completion on reset | logic tests PASS, Codd reset readback pending |
| B3 sizes | New size → one blank and n² positions | Verify counts and no leakage | logic and browser fixture PASS |
| B4 lifecycle | Move → active to complete exactly once | Duplicate/stale final move → 409 | api/index.php; Codd verification pending |
| B5 row/column | Shuffle → 1–3 legal adjacent slides along axis | Reverse recorded solution always legal | generate() on both layers; 900 boards each PASS |
| C1 architecture | Exact fixture → move → rendering/API | Illegal index remains unchanged | tests/logic.*, app.js move/accept, API move |
| C2 adaptation | Complete three unassisted 4×4 runs → history/estimate → next difficulty | Fourth abandoned, assisted and other-size runs excluded | eligibleHistory()/estimate(); synthetic cold start PASS, Codd anchor pending |
| C3 analytics | Complete runs → server history, group means | Empty history, assisted labeling | showAnalytics(); verify actual data on Codd |
| D1 contract | Final tile → POST scores_save → GET scores_list | Invalid JSON, unsupported method | bootstrap.php/index.php; local 503 verified, Codd pending |
| D2 validation | Send index/revision/id → server trust checks | 422, 409, 403, 401; unchanged record | API integration tests pending |
| D3 failure | Test offline read → explicit 503/visit-only | Restore configuration, no hidden sync | scores() local fixture PASS; saved-flow failure pending |
| D4 authorization | Register/login → session, protected owner actions | Invalid password/token/foreign run | bootstrap.php, index.php; Codd pending |
| E1 schema | Register/start/finish → users, profiles, prefs, puzzles, runs, events | Foreign key and uniqueness cases | schema.sql; CLI verification pending |
| E2 ranking | Reload grouped scores | Different size, difficulty or assisted not mixed | scores query, UI; actual data pending |
| E3 integrity | Complete/magic spend → transactional writes | Replay duplicate, compare balance/revision | API + schema; Codd pending |
| E4 DB workflow | CLI manual SQL, configured PHP | Missing driver yields safe JSON 503 | local 503 observed, Codd required |
| F1 resilience | Move→PHP→MySQL→ranking | App-only misconfiguration and recovery | Codd required |
| F2 regression | Recorded board and boundary check | Wrap index 4 when blank 3 rejected | logic tests PASS; real before/after Git evidence pending |
| F3 reproducibility | Clone, schema, config, tests | No DB → explicit guest status | README/release guide; Codd pending |
| G1 customization | Save palette/accent → reload → completion changes auto | Manual palette precedence | preferences, applyTheme; local night PASS, Codd pending |
| G2 gifts | Complete → gift unique row → share → second account | Unearned share 404, duplicate prevention | sg_gifts, share; Codd pending |
| G3 magic | Complete → +3; hint 1 / preview 2 → balance | Exhausted or stale rejected | assist action; Codd pending |
| G4 branching story | Choose forest/village → DB story → next size/mode/difficulty | Invalid branch or incomplete tagged mission → 409 | story API, renderStory; Codd pending |
| G5 social | Request/accept → invite → two-client moves | Stale revision, unauthorized action | sg_friends/runs, polling; Codd pending |
| G6 prediction | Start adaptive → history → normalized effort estimate | No eligible history → easy; abandoned/assisted/other sizes excluded | estimate(), prediction replay; synthetic MAE only, actual holdout pending |
| H1–H8 defense | 16 answers, actual sources, index, live Codd, video | Verify all links, durations, roster | PRESENTATION.md; real recording pending |

## Architecture anchor
Exact near-solved 4×4 fixture: `[1,2,3,4,5,6,7,8,9,10,11,12,13,14,0,15]`. Legal indices 10, 13, 15. Selecting 15 solves. Selecting 3 must be rejected; board and move count unchanged. Row-wrap counterexample blank at index 3 and tile at index 4 must not be legal. Unit fixtures passed. Do not inject a fake completed record on Codd; show actual game records and recorded boards.

## Repeatable failed/passed check
Demonstration of defective adjacency rule (not a historical team bug): `Math.abs(i-z)===1` wrongly accepts wrap from index 3 to 4; actual Manhattan row/column check rejects. Use `tests/logic.test.js` and explain the difference. For D2, replace this example with a real bug introduced and fixed in your own work, including actual commits; do not claim this comparison is a team-history event.
