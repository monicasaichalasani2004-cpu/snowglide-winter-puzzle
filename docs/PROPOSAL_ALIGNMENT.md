# Snowglide proposal alignment

Basis: web pro 3 proposal.docx, sections 1–18. This is a revised implementation draft, not proof of Codd deployment or team-authored contributions.

| Proposal section | Implementation / remaining check |
|---|---|
| 1–3 | Snowglide; Santa’s Workshop; graduate; Monica Sai Chalasani and Thirunavukkarasu Palaniappa; Snowy Village, Northern Lights, Gift Workshop; five grid sizes. |
| 5, 11, 16 | Exact board fixture, tile 13 rejected and tile 15 solves; JS/PHP tests. |
| 8 | Responsive playable interpretation of wireframes, not a pixel-identical copy. |
| 9, 16 | sg_ users, profiles, preferences, puzzle configurations, runs, events, gifts and friends; PHP sessions provide authentication. Runs store current state, timestamps, assistance, story branch, revisions and collaborator. Rankings and analytics are computed from records rather than separately duplicated tables. Verify Codd MySQL. |
| 14 G1 | Scene, palette, accent, reduced motion and audio permission settings; explicit user-start sound. Verify saved preferences after reload. |
| 14 G2 | First delivery, hard win, three-scene and three-delivery streak awards, optional sharing. Verify atomic duplicate protection. |
| 14 G3 | Earn and spend magic, difficulty-based free allowances; reset does not erase assisted classification. Verify concurrent spends. |
| 14 G4 | Tagged branch mission, exact branch setup and server-side completion prerequisite; resume from saved story choice. Verify both branches on Codd. |
| 14 G5 | Accepted friendship, invite/open shared puzzle, owner-first alternating moves and revision guard. Two-client test pending. |
| 14 G6 / 15 S1 | Last three eligible completed unassisted 4×4 runs, ordered by completion. Filter before LIMIT; cold start easy. Synthetic tests exclude abandoned/assisted/other-size rows; actual database fixture pending. |
| 15 S2–S6 | Solvable row/column shuffling, legal highlights, timer, user-triggered music, victory feedback, history and limited hint/preview. |
| 17–18 | Proposal roster and planned responsibilities, release guide, presentation plan and three-link template; actual Git history, evidence, video and verified Codd URL must be supplied. |

## Important differences and remaining verification
The proposal wireframes are design guidance; the implemented layout has a similar responsive hierarchy but different styling. PHP session storage, event log and relational run records fulfill the architectural roles without separate named authentication-token, score, or story-node tables; confirm with instructor if exact table names/entities are mandatory. No Codd credentials were provided, and local PHP lacks mysqli/mbstring. Database integration and concurrent tests remain unverified. The project is AI-assisted; review and independently verify its source and SQL under the course rules. Do not claim generated work, test results or planned roles as your own historical contributions.
