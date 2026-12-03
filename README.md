# Echoes of the Abyss: The Lost Civilization

A 2D underwater adventure game for the University of Bedfordshire module **CIS045-3 Distributed Service Architectures**.

This repository is being built in staged phases. **Phase 6 (game engine)** is the current working stage: you can swim Mission 1, The Forgotten Entrance, and unlock it with the Heart API. Puzzle answers still stay on the server.

Oxygen drain, hazards, and missions 2–5 are not in this stage yet.

## Current features

- Express server with modular folders (config, routes, controllers, services, database)
- SQLite database with foreign keys and a query layer
- Player registration and login with bcryptjs password hashing
- HTTP-only session cookies stored in SQLite
- CSRF protection and rate limiting on account and puzzle routes
- Explorer dashboard that shows the saved virtual identity
- Heart API relic puzzle and Fish API creature scan, checked on the server
- Canvas dive engine with movement, camera, collisions, and pause
- Mission 1: swim to the forgotten entrance and unlock it with a Heart relic
- Underwater-themed landing page

## Technologies

- Node.js 20+
- Express.js
- SQLite via better-sqlite3
- bcryptjs
- Vanilla HTML, CSS, and JavaScript modules
- Heart API: `http://marcconrad.com/uob/heart/api.php`
- Fish API: `http://marcconrad.com/uob/fish/api.php`

## Installation

```powershell
cd "C:\Users\krish\Desktop\Final Year Game project"
copy .env.example .env
npm install
```

Edit `.env` if you need a different port. Keep `SESSION_SECRET` private.

## How to run

```powershell
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

## How to test this stage

1. Open the landing page, click **Login**, then **New explorer? Sign up**.
2. Create an account and open the explorer dashboard.
3. Click **Start dive**. Use WASD or arrow keys to swim east.
4. Press **E** on the stone tablet, then on the glowing lock. Count hearts, ignore carrots.
5. After a correct reading, the entrance opens and your fragment is saved on the server.
6. Practice Heart/Fish puzzles can still be used on the dashboard. Answers are never sent to the browser.
7. Open [http://localhost:3000/health](http://localhost:3000/health). `database` should be `ok`.
8. Run:

```powershell
npm test
```

Player data is stored in `data/game.sqlite`. Password hashes are stored. Plain-text passwords are not.

## API integrations

The two APIs are **not the same**, so they are kept in separate services:

| API | Answer field | Decoy field | Used for |
| --- | --- | --- | --- |
| Heart | `solution` | `carrots` | Relic heart count |
| Fish | `fish` | `chest` | Living fish count |

The game server is the only client of those APIs. The browser talks only to this game.
