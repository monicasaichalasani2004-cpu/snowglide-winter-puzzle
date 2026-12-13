# Release instructions — complete before submission

## 1. Confirm scope and files
This revision follows the uploaded Snowglide proposal: Santa’s Workshop, graduate track, Monica Sai Chalasani and Thirunavukkarasu Palaniappa. Verify actual contribution records and proposal receipt. Save the proposal receipt and verify the final deadline: December 14, 2026, 11:59 PM Eastern. Extract the archive on your Mac; run from the extracted Snowglide directory.

## 2. Configure Codd
Use your assigned username and database (not an example root account). In the commands below replace CAPITALIZED values. Do not copy secrets into shell history, Git, screenshots or the video.

```sh
ssh CODD_USERNAME@codd.cs.gsu.edu
php -v
php -m | grep -E 'mysqli|mbstring|mysqlnd'
mkdir -p ~/public_html/Web/project3
exit
# From the extracted project folder on your Mac:
scp -r index.html assets api CODD_USERNAME@codd.cs.gsu.edu:~/public_html/Web/project3/
scp database/schema.sql CODD_USERNAME@codd.cs.gsu.edu:~/snowglide-schema.sql
ssh CODD_USERNAME@codd.cs.gsu.edu
mysql -h ASSIGNED_DB_HOST -P ASSIGNED_DB_PORT -u ASSIGNED_DB_USER -p ASSIGNED_DB_NAME < ~/snowglide-schema.sql
```
Review every SQL statement before execution; tables use the `sg_` prefix and no CREATE DATABASE or USE. The SQL is an explicit draft for manual review and execution; ensure your own work meets the course's no-automated-generator rule. Configure `PUZZLE_DB_HOST`, `PUZZLE_DB_PORT`, `PUZZLE_DB_NAME`, `PUZZLE_DB_USER`, `PUZZLE_DB_PASS` using the instructor-supported PHP runtime configuration method. Shell exports alone may not reach Apache/PHP. Do not use a publicly readable secrets file or commit credentials. If Codd PHP lacks required extensions, ask the instructor. No shared service changes.

## 3. Verify real database integration
Open the actual course URL (typical pattern `https://codd.cs.gsu.edu/~CODD_USERNAME/Web/project3/`, verify filename case and protocol). Create two **synthetic** accounts with unique names and strong temporary passwords; use separate browser profiles. Start 4×4 easy, complete manually, inspect final POST to `api/scores_save.php` and GET `api/scores_list.php` in Network. Refresh and see persisted leaderboard and balance. Open the MySQL CLI, then run:

```sql
SHOW TABLES LIKE 'sg_%';
SELECT r.id,u.username,p.size,p.mode,p.difficulty,r.moves,r.seconds,r.status,r.assisted,r.revision
FROM sg_runs r JOIN sg_users u ON u.id=r.user_id JOIN sg_puzzles p ON p.id=r.puzzle_id
ORDER BY r.id DESC LIMIT 10;
SELECT user_id,magic,story FROM sg_profiles;
SELECT user_id,gift,shared FROM sg_gifts;
EXPLAIN SELECT id,moves,seconds FROM sg_runs WHERE user_id=REPLACE_TEST_USER_ID AND status='complete' ORDER BY id DESC LIMIT 3;
```
Replace `REPLACE_TEST_USER_ID` with the actual synthetic numeric ID. Compare EXPLAIN against the same query with `IGNORE INDEX (history)` and explain dataset size/cost limitations. Use `SELECT COUNT(*)` before and after an invalid/duplicate request; never expose password hashes or personal records.

## 4. Reproducible acceptance scenarios
- Save three completed unassisted 4×4 runs, record moves/seconds/size/assisted, calculate recommendation before starting adaptive puzzle, then abandon a fourth. Verify the same three completed records still feed the rule. Show actual values in the video.
- Replay identical move request/revision via DevTools on synthetic run; first accepted, second 409; verify unchanged board/revision/count after rejection. Try invalid nonadjacent index → 422; invalid JSON → 400; missing CSRF → 403; unauthenticated state → 401. A non-friend cannot invite or read another run. Use a known recorded board and exact legal index.
- Sign in two clients; friend request/accept; invite one active board, open it in other client; both attempt same revision. Owner moves first, partner moves second. A duplicate/stale or out-of-turn move is rejected and polling converges. Check that only owner can spend/reset. Compare shared gifts after earning and sharing; duplicate share remains one record.
- Earn 3 magic, spend 1 and 2, confirm 0 after reload, retry same revision and attempt another spend. No negative balance. Test manual theme precedence, story forest/village on separate accounts, reload and resume. Test unavailable choice.
- Test offline read button: explicit 503 and visit-only score status. To verify save failure use only your own app's configuration, temporarily set incorrect database name using approved runtime method; do not stop Codd services. Confirm new puzzle guest fallback and no save, reload to clear fallback, restore correct settings and verify real writes. Timeout is uncertain, refresh before retrying.
- Test all 10 viewport/size combinations and all three images, keyboard/focus, reduced motion, user-started audio, stop, reload silence, victory; collect actual screenshots. Use browser Network throttling for repeated-action/timeout cases. Capture actual test evidence in the repository.
- Record the exact Git revision and evidence. Run `git status`, `git log --oneline` and verify secrets absent. Use meaningful commits based on actual work and reviews; do not manufacture earlier dates or teammate contributions.

## 5. GitHub and final upload
Use the existing proposal repository. Clone it first and copy the reviewed project files into the clone (do not overwrite its .git history). From source directory after review:
```sh
git status
git add .
git commit -m "Add reviewed Snowglide puzzle implementation and release documentation"
git push
```
Use your existing repository workflow and branch; never force-push or discard teammate changes. Ensure grader access. Record one 20–25 minute 1080p team video with all members on camera and speaking, live Codd and VS Code walkthrough, Q1–Q11 and all five Q12 answers. Title graduate-only `Project3_Snowglide_CSC6370` or mixed `Project3_Snowglide_CSC4370_6370`; use actual team name. Upload unlisted YouTube or Google Drive Anyone with link — Viewer. Test all links in private window. Replace all three placeholders in the submission template. Each student uploads their own `.txt` to iCollege; no ZIP required.

**Schema note:** The proposal-aligned build uses fresh `sg_` tables, independent of the previous draft `nw_` tables. Do not drop existing tables or copy old data blindly. Verify the actual database and configuration first.
