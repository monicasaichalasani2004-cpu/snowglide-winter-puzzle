# SNOWGLIDE — A Festive Adaptive Fifteen Puzzle

**Version:** Santa’s Workshop – Adaptive Play. **Track:** CSC 6370 (Graduate).

**Team:** Monica Sai Chalasani and Thirunavukkarasu Palaniappa.

**Proposal repository:** https://github.com/monicasaichalasani2004-cpu/snowglide-winter-puzzle

**Planned ownership (from proposal, not proof of completed contributions):** Monica — visual design, controls, accessibility, story screens, UI testing; Thirunavukkarasu — PHP APIs, database, authentication, session security and server testing; both — adaptive difficulty, gifts, magic, social features, integration and presentation. Record actual contributions after review and testing.
CSC 6370 Web Programming · Project 03 · Winter 2026 · Graduate feature track

A festive adaptive sliding puzzle with three original vector scenes (Snowy Village, Northern Lights, Gift Workshop). Default 4×4; 3×3, 6×6, 8×8 and 10×10 are also available. The uploaded proposal explicitly selects Santa’s Workshop and the Snowglide project name.

**Release status:** local source and logic/UI tests available; Codd MySQL, real account-to-account integration, final Git history, team attribution and video must be verified by the team. No live links or process history have been invented. Do not submit the package as a substitute for the required individual three-link text file.

## Play and architecture

- Guest: New puzzle, legal tile slides, hint, 3-second preview, reset, abandonment and completion; everything lives in current page memory. Guest results are never sent or synchronized later.
- Signed-in: PHP owns the board, run lifecycle, revision, earned magic, progress, preferences, friendships and rankings. Browser renders the latest acknowledged state. Every legal saved move is posted to PHP; the final validated move atomically completes the run, awards resources and records an event. Client never supplies moves, time, player or winning status.
- Server ranking: comparable size, scene, difficulty, assisted/unassisted groups; moves, elapsed seconds, finish timestamp and run ID ascending. Shared puzzle completions belong to the owner; collaborators are not individually ranked. The time includes wall-clock time during previews and network waiting. A reset starts a new timer on the same run; prior assistance remains recorded for ranking/adaptive eligibility.
- Shuffle: start at goal, choose an adjacent tile, then continue in the same row/column up to three slides as long as each step remains legal. Avoid immediate reversal between chains. The stored inverse indices are a legal solution, not an optimal solution. Difficulty sets depth (6/14/26, size and scene adjustments); depth is not proven shortest distance. Scene modes also change depth.
- Skill: last three **completed, unassisted 4×4** records, newest completion first. Normalize effort `(seconds + 2*moves) / 16`. Exclude abandoned, assisted and non-4×4 records before limiting to three. Mean below 6 → hard; below 15 → normal; otherwise easy. Cold start → easy. Manual difficulty overrides the recommendation. This is an interpretable heuristic, not a trained ML model. Prediction is expected effort on requested size; baseline is fixed normalized effort 12. See tests/prediction_replay.js for a clearly labeled synthetic comparison, then repeat with actual sanitized records.
- Difficulty allowances: easy 3 hints/2 previews, normal 2/1, hard 1/1. Hint is a greedy Manhattan-distance suggestion, not a guaranteed solution. Earn 3 magic at completion; spend 1 on a hint or 2 on a preview. Server rejects insufficient balances and stale revisions. Magic may be spent on any active owned board; ordinary allowance is independent.
- Theme: saved palette, accent, scene, motion and sound permission, auto changes from day to night when completed history recommends hard; manual day/night wins. Audio is an original synthesized sequence, user-started and stoppable; the beat accelerates with moves. Victory sound occurs only if audio enabled. Reduced motion suppresses CSS animation.
- Story: forest/village choices persist; branch challenges configure mode, size and difficulty. Completing the corresponding tagged story mission unlocks the subsequent rescue/deliver choice; unrelated completed games do not count. Resume branch puzzle starts the tracked branch mission with its settings.
- Social: request friendship and accept by entering sender username from the recipient account. Invite accepted friend to an active owned puzzle. The second client opens the challenge and polls every 2.5 s. Owner-first alternating turns, revision comparison and row locks reject stale and out-of-turn moves; collaborator cannot reset/spend/abandon/invite. Gift sharing is public to signed-in players; unearned gifts cannot be shared.

```mermaid
flowchart LR
 A[HTML button / keyboard] --> B[app.js input + busy guard]
 B --> C[logic.js legal move check]
 C --> D[PHP API + CSRF + session]
 D --> E[Ownership + revision + slide in logic.php]
 E --> F[(Codd MySQL runs / profiles / gifts / events)]
 F --> G[JSON acknowledged board]
 G --> H[app.js render + leaderboard refresh]
```

## Repository structure

`index.html` semantic interface; `assets/style.css` responsive layout; `assets/logic.js` pure browser functions; `assets/app.js` UI, networking and guest lifecycle; `assets/*.svg` locally bundled scene illustrations; `api/index.php` authenticated action router; `api/bootstrap.php` validation and connection; `api/logic.php` server rules; `api/scores_save.php` validated move/score eligibility; `api/scores_list.php` grouped results; `database/schema.sql` explicit InnoDB tables; `tests/` verification scripts; `docs/` rubric, release, development journal, presentation materials.

## Local verification

```sh
node tests/logic.test.js
php tests/logic.test.php
find api -name '*.php' -exec php -l {} \;
node --check assets/app.js
php -S 127.0.0.1:8000
```
Open http://127.0.0.1:8000 for local guest play. The container did not have mysqli, mbstring or Codd credentials; database behavior is implemented but not verified. Browser tests use injected local HTML/CSS/JS and an explicit 503 fixture, because browser navigation was blocked in this environment. They do not prove deployed assets, SQL, audio, or persistence. See `docs/local-test-results.txt` and `docs/CODD_RELEASE.md`.

## Deployment / portfolio

Follow `docs/CODD_RELEASE.md` and the course-supported method for runtime configuration. Only use assigned Codd MySQL, never a GUI or alternate hosted database. No credentials belong in the repository. For the final README add the tested Codd URL, actual roster and contributions, sanitized screenshots and exact Git revision, then complete the feature evidence and presentation index. Keep `docs/DEVELOPMENT_JOURNAL.md` honest. See `docs/FEATURE_EVIDENCE.md` and `docs/PRESENTATION.md`.

### Known limitations / next steps

- No database-backed tests were executable here. Verify all SQL, account workflows, server timezone and PHP extensions on Codd before release.
- Server stores a full board JSON per move and serializes transactions; polling is simple but costs requests and wall-clock time. No offline replay or optimistic client writes. A timed-out mutation may have committed; reopen the authoritative run before retrying.
- Concurrent lock ordering can deadlock; PHP returns a safe error and rolls back, but no automatic deadlock retry is implemented. Production deployments would also benefit from rate limiting and account recovery.
- The model needs real held-out data and error measurement before any claim of prediction accuracy. Leaderboards are comparable by size/mode/difficulty/assistance, not identical shuffle complexity.
- No claim of formal accessibility conformance, browser compatibility beyond the local Chromium checks, or measured deployment performance.
- The guide requires student-authored work and assistance attribution: review, understand, modify, and verify the generated draft yourself; use only assistance permitted by your instructor. See the journal.

## Account repair release

Start with [START_HERE.md](START_HERE.md). Login/registration feedback is now located beside the form; the form shows pending state and prevents repeated requests. A dedicated health endpoint checks PHP session and table access. A private home-directory configuration is optional when permitted by the instructor; environment settings remain preferred. Reset retains used assistance rather than replenishing the per-board allowance. `tests/auth_ui_test.py` uses mocked responses; `tests/api_smoke.py` exercises real HTTP and optionally real MySQL using synthetic test accounts. The latter has not been run with `--database` here. The private configuration file must never enter Git. See repair results in `docs/REPAIR_TEST_RESULTS.txt`.

## Team Contributions

- Monica Sai Chalasani: Frontend, user interface, authentication workflow and application integration.
- Thirunavukkarasu Palaniappa: PHP backend validation, session security, puzzle logic validation, regression testing and Codd configuration.

The public Codd database connection requires further verification.
