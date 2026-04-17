# NotesKeeper

NotesKeeper is a modern notes workspace starter built with the shape of the V1 product already in place:

- Landing page
- Authentication page
- Notes dashboard
- Note detail editor page
- Shared notes page
- Settings page
- Theme persistence
- Prisma schema for users, notes, categories, and sharing

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Prisma + PostgreSQL
- NextAuth-ready auth placeholders

## Current status

This repository now includes the app structure, visual system, mock data, and database schema. It is intentionally split into:

- A polished front-end foundation you can run and iterate on quickly
- Backend-ready utilities and schema definitions for the next implementation step

The authenticated pages currently use a placeholder `requireUser()` helper in [lib/auth.ts](/Users/mallireddyravindrareddy/Documents/noteskeeper/lib/auth.ts) so the UI can be developed before real auth wiring is added.

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template:

```bash
cp .env.example .env
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Start the app:

```bash
npm run dev
```

## Suggested next implementation steps

1. Replace the auth placeholder with NextAuth credentials or Clerk.
2. Add Prisma-backed note/category CRUD through route handlers or server actions.
3. Connect dashboard state to the database instead of `lib/mock-data.ts`.
4. Implement share-note mutations with permission enforcement.
5. Add Playwright coverage for auth, notes CRUD, theme persistence, and sharing permissions.
# noteskeeperv2
# noteskeeperv2
