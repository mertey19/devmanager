# DevProject Manager

This repository contains the full DevProject Manager application in [`devproject-manager`](./devproject-manager).

DevProject Manager is a developer-focused project management dashboard for tracking software ideas, GitHub links, todos, README readiness, tech stacks, social media content plans, library notes, analytics, and Markdown exports.

## Run Locally

```bash
cd devproject-manager
npm install
npm run dev
```

Open http://localhost:3000.

## Build Checks

```bash
cd devproject-manager
npm run lint
npm run build
```

## Desktop App

The app includes Electron packaging scripts and a generated Windows icon:

```bash
cd devproject-manager
npm run desktop:icon
npm run desktop:prepare
npm run desktop:pack
```

Generated build outputs such as `.next`, `dist-desktop`, `dist-electron`, and `node_modules` are intentionally ignored.

## Supabase

Copy `.env.example` to `.env.local`, add your Supabase URL and anon key, then run:

```sql
supabase/migrations/001_initial_schema.sql
```

The migration includes tables, indexes, triggers, and Row Level Security policies.

See [`devproject-manager/README.md`](./devproject-manager/README.md) for the full product README.
