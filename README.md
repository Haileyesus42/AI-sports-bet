# Bolt Odds — Live Sportsbook Odds Tracker

A real-time odds dashboard for the Ethiopian market: it subscribes to a live sportsbook feed, filters it down to the leagues and books you care about, and streams updates to a React dashboard over Socket.IO.

Built because the odds that matter were buried in a firehose — the app keeps a focused, always-current board of NBA, NFL, MLB, NHL, UFC, and EPL lines from FanDuel and DraftKings, with a watchlist for bets you are tracking and Telegram notifications when something moves.

---

## Contents

- [How it works](#how-it-works)
- [Stack](#stack)
- [Repository layout](#repository-layout)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Security notice](#security-notice)
- [Status and limitations](#status-and-limitations)

---

## How it works

```
 SPRO odds feed (WSS)
        │  filtered by league + sportsbook
        ▼
 Express + Socket.IO server ──► gameCache.json    (latest snapshots)
        │                    └─► tracked_bets.json (watchlist)
        │  socket events
        ▼
 React dashboard (MUI) — market monitor · tracked bets · Telegram settings
```

The server maintains a 200-item in-memory cache of game snapshots and mirrors it to disk so a restart does not start from an empty board. Clients receive the cache on connect and incremental updates afterwards.

## Stack

| Layer | Technology |
|---|---|
| Server | Node 20, Express, Socket.IO, `ws`, `node-fetch` |
| Client | React 19 (Create React App), MUI, styled-components, Redux Toolkit, Socket.IO client |
| Integration | SPRO odds feed (WSS), Telegram Bot API |
| Deployment | Railway (`railway.json`), static build served by Express in production |

## Repository layout

```
server/
  server.js              feed connection, cache, Socket.IO fan-out, Express app
  routes/                tracked-bets and notification endpoints (see Status)
  services/              Telegram notification formatting and delivery
client/
  src/pages/             dashboard · market monitor · tracked bets · sidebar
  src/components/        bet filters, bets table, Telegram controls
  src/utils/             socket client, themes, bundled market metadata
  build/                 production bundle served by the server
railway.json             deployment configuration
```

## Quick start

Requires Node 18+ and an SPRO API key.

```bash
npm install                     # installs both workspaces and builds the client

cp server/.env.example server/.env    # then set SPRO_API_KEY
cp client/.env.example client/.env

npm start                       # serves the API and the built client on :8000
```

For client development with hot reload, run the two processes separately:

```bash
cd server && npm run dev        # API + Socket.IO
cd client && npm start          # CRA dev server on :3000
```

Open <http://localhost:3000> in development, or <http://localhost:8000> against the built bundle.

## Configuration

| Variable | Where | Purpose |
|---|---|---|
| `SPRO_API_KEY` | `server/.env`, `client/.env` | Authentication for the odds feed |
| `PORT` | `server/.env` | HTTP port (default 8000) |
| `NODE_ENV` | environment | `production` serves `client/build` and the SPA fallback |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | environment | Telegram notifications |

`.env` files are ignored by git. Only the `.env.example` templates are tracked.

## Deployment

`railway.json` builds the client and starts `node server/server.js`. In production the Express process serves both the Socket.IO endpoint and the static bundle, so a single service is enough.

## Security notice

`server/.env` and `client/.env` were previously committed to this repository, exposing an API key in the public history. Both files are now untracked and ignored, but **the exposed key must be treated as compromised and rotated with the provider**. Untracking a file does not remove it from existing clones or from the repository history.

## Status and limitations

- **Prototype.** No tests, no authentication on the dashboard, and no rate limiting.
- **Single process by design.** The cache and the watchlist are per-instance JSON files, so horizontal scaling would need a shared store.
- **`server/routes/` is not mounted.** The tracked-bets and notification routes exist but are never registered in `server.js`; the dashboard currently calls the feed directly.
- **Build output is committed** (`client/build/`) so the Railway deploy does not need a build step. Regenerate it with `cd client && npm run build` after client changes.
- **Third-party data.** Odds data is supplied by SPRO; its terms of use govern redistribution. The app displays prices, it does not place bets.
