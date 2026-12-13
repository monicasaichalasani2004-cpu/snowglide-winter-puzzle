# ❄️ SNOWGLIDE — A Festive Adaptive Fifteen Puzzle

**CSC 6370 – Web Programming | Project 03 | Winter 2026**

**Version:** Santa’s Workshop – Adaptive Play  
**Academic Track:** Graduate

## Project Overview

Snowglide is an interactive, winter-themed sliding puzzle application that combines traditional fifteen-puzzle mechanics with adaptive difficulty, festive visuals, personalized gameplay, strategic assistance, interactive storytelling and multiplayer collaboration.

The application provides an engaging puzzle-solving experience while tracking player performance and recommending suitable difficulty levels based on completed games.

## Team Members

| Team Member | GitHub | Primary Responsibilities |
|---|---|---|
| Monica Sai Chalasani | [monicasaichalasani2004-cpu](https://github.com/monicasaichalasani2004-cpu) | Frontend, visual design, puzzle controls, accessibility, story interface and UI testing |
| Thirunavukkarasu Palaniappa | [thiruna31](https://github.com/thiruna31) | Backend, PHP APIs, MySQL database, authentication, session security and server-side testing |

Shared responsibilities include adaptive difficulty, rewards, strategic magic, social features, system integration and project presentation.

The responsibilities above reflect the proposed team allocation. Actual contributions are documented through GitHub commits, testing evidence and the development journal.

## Project Objectives

- Develop a responsive and accessible winter-themed sliding puzzle.
- Implement solvable puzzle generation and legal tile movements.
- Provide personalized difficulty recommendations.
- Store player progress using PHP and MySQL.
- Support interactive storytelling, achievements and collaborative gameplay.
- Demonstrate secure full-stack web application development.

## Key Features

### Puzzle Gameplay

- Default 4×4 fifteen-puzzle board.
- Additional board sizes: 3×3, 6×6, 8×8 and 10×10.
- Solvable puzzle shuffling.
- Legal adjacent tile movements.
- Move counter and elapsed timer.
- Keyboard and pointer controls.
- Reset and new-game functionality.
- Limited hints and image previews.

### Winter Scenes

Snowglide includes three locally bundled vector illustrations:

- Snowy Village
- Northern Lights
- Gift Workshop

Each scene provides a distinct festive puzzle-solving experience.

## Santa’s Workshop Requirements

| ID | Requirement | Implementation |
|---|---|---|
| S1 | Adaptive Play | Performance-based difficulty recommendations |
| S2 | Dynamic Mechanics | Multiple board sizes, legal moves and solvable shuffling |
| S3 | Audio-Visual Experience | Interactive animations, timer and synthesized music |
| S4 | Celebrations | Victory effects and completion sounds |
| S5 | Progress and Analytics | Game history, leaderboard and performance statistics |
| S6 | Assistance | Limited hints, timed previews and difficulty-based allowances |

## Graduate Features

| ID | Feature | Implementation |
|---|---|---|
| G1 | Advanced Festive Themes | Custom palettes, day/night modes and accessibility preferences |
| G2 | Comprehensive Gifts | Achievements, collectible rewards and gift sharing |
| G3 | Strategic Magic | Earn and spend magic resources for assistance |
| G4 | Interactive Christmas Story | Branching story choices and puzzle-based progression |
| G5 | Advanced Social Features | Friend requests, shared challenges and collaborative solving |
| G6 | Predictive Analytics | Historical performance analysis and difficulty recommendations |

## Adaptive Difficulty

Snowglide evaluates the player's last three completed, unassisted 4×4 puzzle sessions.

The performance score is calculated using:

`Normalized Effort = (Elapsed Seconds + 2 × Moves) / 16`

| Average Normalized Effort | Recommended Difficulty |
|---|---|
| Below 6 | Hard |
| 6 to below 15 | Normal |
| 15 or above | Easy |

Players without sufficient history receive an easy recommendation initially. Players may also manually select a difficulty.

Abandoned games, assisted games and non-4×4 games are excluded from the adaptive history.

The recommendation system uses an interpretable performance heuristic rather than a trained machine-learning model.

## Strategic Magic and Rewards

Players earn magic resources by completing validated puzzle sessions.

| Action | Magic |
|---|---:|
| Complete a puzzle | +3 |
| Purchase a hint | −1 |
| Purchase an image preview | −2 |

Ordinary assistance allowances depend on the selected difficulty.

| Difficulty | Hints | Previews |
|---|---:|---:|
| Easy | 3 | 2 |
| Normal | 2 | 1 |
| Hard | 1 | 1 |

The server validates resource balances, puzzle ownership and session revisions before processing magic transactions.

## Interactive Christmas Story

The story mode allows players to make branching decisions and complete corresponding puzzle challenges.

Story progression depends on completing the required mission rather than unrelated puzzle sessions. Player choices and progression are designed to persist through the database.

## Social and Collaborative Gameplay

Registered players can:

- Send and accept friend requests.
- Invite friends to active puzzles.
- Participate in turn-based collaborative solving.
- Share earned gifts.
- Compare leaderboard performance.

Server-side ownership checks, revision validation and transaction locking protect collaborative puzzle state.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Semantic application structure |
| CSS3 | Responsive layout, winter themes and animations |
| JavaScript | Puzzle mechanics, interactions and API communication |
| PHP | Backend APIs, authentication and server validation |
| MySQL | Persistent application data |
| SVG | Winter-themed puzzle illustrations |
| Git and GitHub | Version control and team collaboration |
| Codd | Course-assigned application and database hosting |

## System Architecture

The application follows a client-server architecture:

**Player Input → JavaScript Puzzle Engine → PHP JSON API → MySQL Database → Updated User Interface**

Guest gameplay operates in browser memory. Registered gameplay uses server-managed puzzle state, validated moves and persistent player records.

The server controls game completion, rewards, score eligibility and collaborative puzzle revisions.

## Project Structure

```text
snowglide-winter-puzzle/
├── index.html
├── assets/
│   ├── style.css
│   ├── app.js
│   ├── logic.js
│   └── SVG scene illustrations
├── api/
│   ├── bootstrap.php
│   ├── index.php
│   ├── logic.php
│   ├── scores_save.php
│   └── scores_list.php
├── database/
│   └── schema.sql
├── tests/
├── docs/
├── .gitignore
├── README.md
└── SUBMISSION_LINKS_TEMPLATE.txt
```

## Installation and Local Execution

### Prerequisites

- Git
- PHP
- Node.js
- MySQL for database-backed functionality
- PHP mysqli and mbstring extensions

### Clone the Repository

```bash
git clone https://github.com/monicasaichalasani2004-cpu/snowglide-winter-puzzle.git
cd snowglide-winter-puzzle
```

### Start the Application

```bash
php -S 127.0.0.1:8000
```

Open the following URL in your browser:

http://127.0.0.1:8000

Guest gameplay can be accessed without database configuration. Registered gameplay requires a configured MySQL connection.

## Database Configuration

The application is designed to use the course-assigned Codd MySQL database.

The database supports:

- User accounts and profiles
- Player preferences
- Game sessions and puzzle states
- Scores and leaderboards
- Achievements and magic resources
- Story progression
- Friendships and collaborative challenges
- Performance analytics

The database schema is available in `database/schema.sql`.

Follow `docs/CODD_RELEASE.md` for deployment and configuration instructions. Database credentials must not be committed to GitHub.

## Security

The application incorporates server-side security mechanisms, including:

- Password hashing and verification.
- Session-based authentication.
- CSRF protection.
- Prepared SQL statements.
- Input validation