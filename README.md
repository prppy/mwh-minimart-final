# MWH Minimart

A minimart management app with a React Native (Expo) frontend and an Express + Prisma backend.

---

## Project Structure

```
mwh-minimart-final/
├── client/   # Expo (React Native) app
└── server/   # Express API with Prisma + PostgreSQL
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) 22. With nvm, run `nvm install` in the project folder
- [Expo Go](https://expo.dev/go) on your phone, or an iOS/Android simulator
- pnpm: `npm install -g pnpm@10` (the only time npm is needed)
- A `.env` file in `server/` (see below)

---

## Frontend (client/)

### First-time setup

```bash
cd client
pnpm install
bash scripts/setup-ui.sh   # generates Gluestack UI components
```

> **Prerequisites for `setup-ui.sh`**
> - Node.js **v20.19.4 or higher** is required by Expo. If you use nvm, the script will switch automatically; otherwise ensure your active Node version is v20.19.4+.
> - If this is the **first time** Gluestack has been set up on your machine, run `pnpm dlx gluestack-ui init` inside `client/` before the setup script. This is a one-time interactive step that configures the CLI for the project.

### Running the app

```bash
cd client
pnpm dev
```

Then scan the QR code with Expo Go, or press `i` for iOS simulator / `a` for Android emulator / `w` for browser.

### Environment variables

Create `client/.env` with:

```env
EXPO_PUBLIC_BACKEND_URL=http://localhost:3000/api
```

---

## Backend (server/)

### First-time setup

```bash
cd server
pnpm install
pnpm exec prisma generate
pnpm exec prisma migrate deploy
```

### Running the server

```bash
cd server
pnpm dev          # development (auto-restarts on change)
pnpm start        # production
pnpm test         # access rules
```

The server runs on port `3000` by default.

Some access tests need real records and are skipped unless you name a throwaway database on your own computer. They change its data, so never use a real one:

```bash
export TEST_DATABASE_URL=postgresql://user:password@localhost:5432/minimart_test
DATABASE_URL=$TEST_DATABASE_URL DIRECT_URL=$TEST_DATABASE_URL pnpm exec prisma db push
pnpm test
```

### Locking the database

After creating the tables, or adding one, run `server/migrations/lock_database.sql` so that only the server can reach them. It works on Supabase and on any other Postgres server.

### Environment variables

Create `server/.env` with:

```env
DATABASE_URL=your_supabase_postgres_connection_string
DIRECT_URL=your_supabase_direct_connection_string

PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:8081

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRES_IN=7d
PEPPERED_SECRET=your_pepper_secret
```

`DATABASE_URL` and `DIRECT_URL` can be found in your Supabase project under **Settings → Database → Connection string**.

---

## Adding a new Gluestack UI component

Gluestack UI components are not committed to the repo. To add a new one, use the wrapper script instead of running `pnpm dlx gluestack-ui add` directly:

```bash
bash client/scripts/add-ui.sh <component>

# Example
bash client/scripts/add-ui.sh toast
```

This installs the component **and** automatically updates `client/scripts/ui-components.txt` so everyone else gets it the next time they run `setup-ui.sh`. Commit `ui-components.txt` after running the script.

```bash
git add client/scripts/ui-components.txt
git commit -m "Add <component> to Gluestack UI components"
```

---

## Deployment

Every pull request is tested and built by GitHub. Merging to `main` deploys to Railway. See [docs/deploy.md](docs/deploy.md).
