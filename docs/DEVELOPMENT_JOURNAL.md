# Development journal — actual records only

## Draft build record (December 12, 2026)
- Scope: Santa adaptive play + graduate requirements selected provisionally based on guide; approved proposal and actual team roster have not been supplied.
- Implementation draft: separated browser logic, server validation/transactions, CSS and view; explicit schema and three SVG scenes; guest fallback; story, magic, shared gifts, collaborative challenges and heuristic prediction.
- Verification: JS/PHP randomized shuffle inverse paths; invalid move and row boundary; cold start; browser fixture tests across sizes and widths. See exact output in local-test-results.txt. PHP lint and Node syntax checks passed. Browser's HTTP navigation was blocked; adapted test to inline real source with a simulated API 503. This is not Codd evidence. No database driver or course credentials available.
- Design choice: index-based neighbor candidates rather than scanning all tiles; local benchmark recorded. One server round trip per saved move chosen for authoritative eligibility over client-submitted totals; cost is latency. Need Codd timing and two-client verification.
- Assistance: ChatGPT generated this initial implementation draft, illustrative assets, testing scripts and documentation based on the uploaded requirements. Students must review policy, independently understand and verify code, and document their actual modifications, decisions and tests. Do not present generated work or invented process as personally implemented.

## Proposal-aligned revision (December 13, 2026)
- Reviewed the supplied 11-page Snowglide proposal. Updated name, team roster, scene names, repository and architecture fixture.
- Corrected recommendation eligibility: filter to completed, unassisted 4×4 records before selecting the latest three. Regression fixture includes abandoned, assisted and other-size records.
- Replaced unrelated-win story gate with a tagged branch mission completion check; added alternating collaboration turns and preference fields. Reset retains prior assistance classification. Added latest-request guard for ranking responses.
- Local tests rerun; output in local-test-results.txt. This is generated draft revision evidence, not evidence of student-authored changes or Codd verification.

## Complete with actual team evidence
For each actual sprint or review, record date, participants, requirement, planned versus actual, issue link, commit/PR, acceptance result, failed approach, corrective change and retrospective. Add the approved proposal receipt and real milestone screenshots. Do not backdate entries.

| Date | Member / level | Issue / actual task | Source / commit | Review and result | Next action |
|---|---|---|---|---|---|
| Pending | Actual roster | Codd schema and configuration review | Pending | Pending real CLI evidence | Validate |
| Pending | Actual roster | Collaboration and concurrent state tests | Pending | Pending two-account evidence | Record |
| Pending | Actual roster | Video and final release | Pending | Pending link verification | Submit |

### Repair release — account responsiveness and setup
The reported account buttons appeared unresponsive. Source inspection identified feedback below the puzzle and database configuration dependent on PHP environment variables. AI-assisted repair moved feedback to the account panel, added pending controls and a connection diagnostic, scoped the session cookie, hardened CSRF checks, retained consumed assistance on reset, and added a private configuration option plus explicit tests. Local logic and mock UI tests passed; real local PHP HTTP error paths passed. MySQL driver was unavailable and package installation could not proceed because network DNS is unavailable. Team must review the changed files, reconcile existing branch work, run Codd verification, and record actual individual changes and evidence. No new team contributions, database success, or commits are claimed here.

### December 14, 2026 - Branch integration

Thirunavukkarasu integrated the backend branch with origin/main using AI-assisted conflict resolution. Backend security checks and malformed-board regression tests were retained alongside the updated frontend and database configuration. PHP syntax checks passed. Final integration tests and public Codd database verification remain pending.
