# Detective Master — Developer Guide

This guide is for engineers who want to **clone, configure, and run** Detective Master locally or deploy it to production.

For end-user gameplay instructions, see **[USER_GUIDE.md](USER_GUIDE.md)**.

---

## Table of contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Clone and install](#clone-and-install)
4. [Environment configuration](#environment-configuration)
5. [Database setup](#database-setup)
6. [Running locally](#running-locally)
7. [Mobile development](#mobile-development)
8. [Project structure](#project-structure)
9. [Available scripts](#available-scripts)
10. [API documentation](#api-documentation)
11. [Docker](#docker)
12. [Production build](#production-build)
13. [Troubleshooting](#troubleshooting)
14. [Further reading](#further-reading)

---

## Overview

Detective Master is an **npm workspaces monorepo**:

| Package    | Path       | Description                                      |
| ---------- | ---------- | ------------------------------------------------ |
| `api`      | `api/`     | Express + TypeScript REST API, Mongoose, OpenAI  |
| `mobile`   | `mobile/`  | Expo SDK 54 + React Native app                   |
| `shared`   | `shared/`  | Shared TypeScript types and Zod validators       |

```
Mobile App  →  REST API  →  Service Layer  →  Repository  →  MongoDB
                     ↓
               OpenAI Service
```

---

## Prerequisites

Install the following before you begin:

| Tool            | Version        | Notes                                      |
| --------------- | -------------- | ------------------------------------------ |
| **Node.js**     | ≥ 20.19.4      | Required for Expo SDK 54 / Metro           |
| **npm**         | ≥ 10           | Comes with Node.js                         |
| **Git**         | Latest         | To clone the repository                    |
| **MongoDB**     | 7.x            | Local (Docker) or [MongoDB Atlas](https://www.mongodb.com/atlas) |
| **OpenAI key**  | —              | [platform.openai.com](https://platform.openai.com) |
| **Expo Go**     | SDK 54         | For testing on a physical device (optional)|

Optional:

- **Docker Desktop** — run MongoDB and/or the API in containers
- **Android Studio / Xcode** — for emulators or production builds

---

## Clone and install

```bash
git clone <repository-url> detective
cd detective
npm install
npm run build:shared
```

The `build:shared` step compiles `@detective/shared`, which both `api` and `mobile` depend on.

---

## Environment configuration

### Root `.env` (API)

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

| Variable               | Required | Description                                      |
| ---------------------- | -------- | ------------------------------------------------ |
| `MONGODB_URI`          | Yes      | MongoDB connection string                        |
| `JWT_ACCESS_SECRET`    | Yes      | Min 32 characters — access token signing key     |
| `JWT_REFRESH_SECRET`   | Yes      | Min 32 characters — refresh token signing key    |
| `OPENAI_API_KEY`       | Yes      | OpenAI API key for case/interrogation AI         |
| `OPENAI_MODEL`         | No       | Default: `gpt-4o-mini`                           |
| `PORT`                 | No       | Default: `4000`                                  |
| `CORS_ORIGIN`          | No       | Default: `http://localhost:8081`                 |
| `JWT_ACCESS_EXPIRES_IN`| No       | Default: `15m`                                   |
| `JWT_REFRESH_EXPIRES_IN`| No      | Default: `7d`                                    |
| `RATE_LIMIT_MAX`       | No       | General API rate limit per window                |
| `AI_RATE_LIMIT_MAX`    | No       | Stricter limit for AI endpoints                  |

Generate secure JWT secrets (example):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run that twice — once for access, once for refresh.

### Mobile `.env`

Create `mobile/.env` for the Expo app:

```env
EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1
```

**Physical device testing:** replace `localhost` with your computer's LAN IP:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.100:4000/api/v1
```

Phone and PC must be on the **same Wi‑Fi network**. Restart Expo after changing this file.

---

## Database setup

### Option A — Docker (local)

```bash
docker compose up mongo -d
```

Uses `mongodb://localhost:27017/detective` (already set in `.env.example`).

### Option B — MongoDB Atlas (cloud)

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow your IP (or `0.0.0.0/0` for dev).
3. Copy the connection string into `.env`:

   ```env
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/detective
   ```

---

## Running locally

Open **two terminals** from the repo root.

### Terminal 1 — API

```bash
npm run dev:api
```

Expected output:

```
Detective Master API running on port 4000
Swagger docs: http://localhost:4000/api/docs
```

Verify: open `http://localhost:4000/health` — should return `{ "status": "ok" }`.

### Terminal 2 — Mobile

```bash
npm run dev:mobile
```

Or with a clean Metro cache:

```bash
cd mobile
npx expo start --clear
```

- Press **`a`** — open on Android emulator  
- Press **`i`** — open on iOS simulator  
- **Scan QR code** — open in Expo Go on a physical device (SDK 54)

---

## Mobile development

### Expo SDK

This project uses **Expo SDK 54** with:

- React 19.1.0  
- React Native 0.81.5  
- Expo Go **SDK 54** on your test device  

### Monorepo notes

- Entry point: `mobile/index.js` (not `expo/AppEntry.js`) to avoid workspace resolution issues.
- Navigation lives in `mobile/src/core/` (not `src/app/`) to avoid Expo Router auto-detection.
- Metro is configured for npm workspaces in `mobile/metro.config.js`.
- Root `package.json` pins `react` and `react-native` via `overrides` to prevent version conflicts.

### First-time device checklist

1. API running and reachable from your phone's network.
2. `mobile/.env` uses your PC's LAN IP, not `localhost`.
3. Expo Go version matches SDK 54.
4. Run `npx expo start --clear` after env or dependency changes.

---

## Project structure

```
detective/
├── api/
│   └── src/
│       ├── config/         # env, database, OpenAI
│       ├── controllers/    # HTTP handlers
│       ├── services/       # Business logic + AI engines
│       ├── repositories/   # Data access
│       ├── models/         # Mongoose schemas
│       ├── routes/         # Express routes
│       ├── middlewares/    # auth, validation, rate limit
│       ├── prompts/        # OpenAI prompt templates
│       └── utils/
├── mobile/
│   └── src/
│       ├── core/           # navigation, providers
│       ├── features/       # feature-based screens
│       ├── components/     # reusable UI
│       ├── services/       # apiClient, tokenStorage
│       └── theme/
├── shared/
│   └── src/                # types, constants, Zod schemas
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   └── GAMEPLAY.md
├── docker-compose.yml
├── .env.example
├── USER_GUIDE.md           # End-user documentation
└── DEVELOPER_GUIDE.md      # This file
```

### Architecture patterns

- **API:** Controller → Service → Repository → Model  
- **AI:** Dedicated services (`CaseGenerator`, `InterrogationEngine`, `NotebookGenerator`, `ResolutionEvaluator`)  
- **Mobile:** Feature folders + Zustand auth store + React Navigation  
- **Auth:** JWT access (15 min) + refresh (7 days), bcrypt password hashing  

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for more detail.

---

## Available scripts

Run from the **repository root**:

| Command              | Description                          |
| -------------------- | ------------------------------------ |
| `npm install`        | Install all workspace dependencies   |
| `npm run build:shared` | Compile shared TypeScript package  |
| `npm run dev:api`    | Start API with hot reload (`tsx`)    |
| `npm run dev:mobile` | Start Expo dev server                |
| `npm run build:api`  | Compile API to `api/dist/`           |
| `npm run lint`       | Lint api + mobile                    |
| `npm run format`     | Format code with Prettier            |

### API-only (inside `api/`)

| Command        | Description              |
| -------------- | ------------------------ |
| `npm run dev`  | Development server       |
| `npm run build`| TypeScript compile       |
| `npm run start`| Run compiled production build |

### Mobile-only (inside `mobile/`)

| Command           | Description           |
| ----------------- | --------------------- |
| `npm run start`   | Expo dev server       |
| `npm run android` | Open on Android       |
| `npm run ios`     | Open on iOS           |

---

## API documentation

With the API running:

| Resource    | URL                                      |
| ----------- | ---------------------------------------- |
| Health check| `http://localhost:4000/health`           |
| Swagger UI  | `http://localhost:4000/api/docs`         |
| Base URL    | `http://localhost:4000/api/v1`           |

Full endpoint list: [docs/API.md](docs/API.md).

### Quick API test

```bash
# Register
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@test.com","password":"password123","displayName":"Dev Detective"}'
```

---

## Docker

### MongoDB only

```bash
docker compose up mongo -d
```

### Full stack (API + MongoDB)

```bash
docker compose up --build
```

Ensure `.env` exists at the repo root before running.

---

## Production build

### API

```bash
npm run build:shared
npm run build:api
cd api
npm run start
```

Set `NODE_ENV=production` and use strong JWT secrets and MongoDB Atlas in production.

### Mobile

For store releases, use [EAS Build](https://docs.expo.dev/build/introduction/):

```bash
cd mobile
npx eas build --platform android
npx eas build --platform ios
```

Set `EXPO_PUBLIC_API_URL` to your **production API URL** before building.

---

## Troubleshooting

### API won't start — invalid environment variables

Check `.env` at the repo root. All required fields must be set and JWT secrets must be ≥ 32 characters.

### `Cannot find module '@detective/shared'`

```bash
npm run build:shared
```

### Mobile: `PlatformConstants` / TurboModule error

Usually a React Native version mismatch in the monorepo. Ensure:

- `mobile/package.json` has `react-native: 0.81.5`
- Run `npx expo start --clear`
- Use Expo Go SDK 54

### Mobile: `Cannot find module 'babel-preset-expo'`

```bash
cd mobile
npx expo install babel-preset-expo
```

### Mobile: API requests fail on physical device

- Use LAN IP in `mobile/.env`, not `localhost`.
- Confirm API is listening on `0.0.0.0` (default for Express).
- Check Windows firewall allows port 4000.

### Mobile: `Unable to resolve "expo"`

Run `npm install` from the repo root. Ensure Metro uses `mobile/node_modules` (see `mobile/metro.config.js`).

### Case generation fails

- Verify `OPENAI_API_KEY` is valid and has credits.
- Check API logs for OpenAI errors.
- AI endpoints have stricter rate limits (`AI_RATE_LIMIT_MAX`).

### Port 8081 already in use

```bash
npx expo start --port 8082
```

Or stop the process using port 8081.

---

## Further reading

| Document | Description |
| -------- | ----------- |
| [USER_GUIDE.md](USER_GUIDE.md) | End-user app usage |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design |
| [docs/API.md](docs/API.md) | REST endpoint reference |
| [docs/GAMEPLAY.md](docs/GAMEPLAY.md) | Game mechanics and scoring |

---

## Tech stack summary

| Layer    | Technology |
| -------- | ---------- |
| Mobile   | React Native, Expo SDK 54, TypeScript, Zustand, React Navigation |
| API      | Node.js, Express, TypeScript, Mongoose |
| AI       | OpenAI GPT (`gpt-4o-mini` default) |
| Database | MongoDB |
| Auth     | JWT + bcrypt |
| Tooling  | ESLint, Prettier, Husky, Swagger |

---

## License

Private — all rights reserved.
