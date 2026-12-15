# Snowglide repair release — start here

The original Snowglide proposal, theme artwork, Santa's Workshop requirements and graduate features are retained. This revision addresses account feedback, PHP session handling, database configuration, and several gameplay/verification issues. A working account requires **real PHP and MySQL**; simply double-clicking index.html or using GitHub Pages/Live Server cannot provide that backend.

## 1. Deploy on Codd from your Mac

Extract the ZIP in Downloads. If you already deployed a previous version, back up that directory first. This package is based on the previously supplied Snowglide ZIP, not your latest GitHub branch; review the changes before replacing any teammate's work. Use your own course-provided Codd directory if it differs from `Web/project3`.

```bash
cd ~/Downloads/Snowglide
ssh mchalasani1@codd.cs.gsu.edu 'mkdir -p ~/public_html/Web/project3'
scp -r index.html assets api mchalasani1@codd.cs.gsu.edu:~/public_html/Web/project3/
scp database/schema.sql mchalasani1@codd.cs.gsu.edu:~/snowglide-schema.sql
scp tools/configure_codd.sh mchalasani1@codd.cs.gsu.edu:~/snowglide-configure.sh
ssh mchalasani1@codd.cs.gsu.edu
```

## 2. Database setup

If the correct schema and PHP runtime credentials are already configured, do not change them. Skip to step 3. Otherwise, use the course-approved method for the five `PUZZLE_DB_*` variables and import the reviewed `snowglide-schema.sql` with your **assigned** MySQL CLI credentials. No GUI, no hosted replacement database, no credentials committed to Git.

If your instructor allows a private home-directory configuration readable by your PHP runtime, the included optional helper imports the existing SQL and creates `~/.snowglide-db.json` with 0600 permissions (outside public_html). On Codd:

```bash
bash ~/snowglide-configure.sh ~/snowglide-schema.sql
```

Enter the assigned MySQL host, port, database name, user and password. This is not necessarily the same as your SSH login. The helper will refuse to overwrite an existing config. If PHP cannot read the file, use course-supported runtime variables instead; never make the config world-readable or put it in the web directory. The schema is non-destructive (`CREATE TABLE IF NOT EXISTS`) but will not automatically migrate incompatible existing tables. Review schema differences with your teammate/instructor. Do not drop existing tables.

## 3. Check actual account access

Open `https://codd.cs.gsu.edu/~mchalasani1/Web/project3/` only after deployment. Confirm the address matches your actual course directory. Hard-refresh the browser (Mac: Cmd+Shift+R). The account panel shows PHP and MySQL status automatically; click **Check server connection** again if necessary.

- PHP API not found: check that the `api` directory was copied and URL case is correct.
- PHP MySQL driver unavailable: contact Codd support/instructor; do not install or change shared services yourself.
- Database settings unavailable: use the course-approved runtime setup; shell exports alone may not reach web PHP.
- Cannot connect: verify assigned settings with the MySQL CLI; do not share your password.
- Schema missing/outdated: review and import the assigned schema; do not delete existing records.
- Connection healthy: create a new test account (3–32 letters/numbers/underscores; password 8+ characters). If already registered, sign in instead. Use your own unique password. No accounts are pre-created.

The diagnostic checks table readability; it does not establish write permissions or complete account integration. Test actual account registration, reload, a saved puzzle and CLI readback.

## 4. Verify real integration before submission

From your Mac, within the extracted folder:

```bash
python3 tests/api_smoke.py 'https://codd.cs.gsu.edu/~mchalasani1/Web/project3/' --database
```

Use the actual deployed URL. This command creates two clearly synthetic test accounts, completes three easy puzzles, checks stored preferences/rewards, tests stale/invalid/unauthorized requests, tests abandonment exclusion and collaboration, and prints results. It leaves synthetic records for evidence. Do not run on someone else's database. It does not test every UI or rubric requirement; see `docs/CODD_RELEASE.md` for further checks and SQL readback. For local guest practice use `php -S 127.0.0.1:8000` and open that URL. For local real MySQL testing only, import the schema into an existing local test DB and run `bash tools/start_local.sh` (requires PHP mysqli); Codd remains mandatory for submission.

## 5. Preserve team Git history

Review and merge the repair changes into the existing proposal repository. Do not replace `.git` or force-push. The repair changes `index.html`, `assets/app.js`, `assets/style.css`, `api/bootstrap.php`, `api/index.php`, `tests/browser_test.py` and adds account/HTTP tests and setup helpers. The latest remote code was not inspected, so reconcile conflicts rather than overwriting Thiru's or Monica's actual contributions. Record assistance and real test outcomes in the development journal.

**Verified here:** JavaScript/PHP logic, syntax, mock-browser account UI, browser gameplay and responsive tests, and real HTTP token/guest/CSRF/outage responses. **Not verified here:** successful MySQL registration/login, Codd deployment, database writes, full two-client integration, or grading. This environment lacks mysqli and network access to install it. The automated database test is supplied but has not run against a real database. Do not claim these tests passed until you run them on Codd.
