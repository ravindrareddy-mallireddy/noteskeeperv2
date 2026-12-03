# NotesKeeper

NotesKeeper is a **front-end prototype** of a notes workspace built with Next.js, React and TypeScript. Users can write notes, organise them into categories, share them with other accounts (view or edit) and switch between light and dark themes. The app has no backend: all data, including user accounts, is stored in the browser's `localStorage`. Sign-in is a mock for demonstration only. A Prisma schema for a PostgreSQL backend is included but not yet connected.

## Key features

All of these are present in the code and run entirely in the browser.

- **Pages**: landing page, sign-in/sign-up, notes dashboard, note editor (`/notes/[id]`), shared notes, settings and a 404 page (`app/`).
- **Notes**: create, edit (title, content, category) and delete (`components/providers/notes-provider.tsx`, `components/notes/note-editor.tsx`, `components/notes/dashboard-shell.tsx`).
- **Categories**: create, rename and delete, with a check for duplicate names (`notes-provider.tsx`).
- **Sharing**: share a note with another local account by email with 'view' or 'edit' permission, remove a share, and edit only when permitted (`shareNote`, `removeShare`, `canEditNote` in `notes-provider.tsx`).
- **Mock authentication**: sign-up and log-in against accounts kept in `localStorage`, with a session in `localStorage` and a guard that redirects guests to `/auth` (`components/providers/auth-provider.tsx`, `components/auth/auth-guard.tsx`).
- **Theme**: light, dark or system, saved in `localStorage` (`components/providers/theme-provider.tsx`).

## Architecture

A single Next.js App Router project with no API routes or server actions.

```
app/                    Pages (landing, auth, notes, notes/[id], shared, settings, not-found)
components/
  providers/            React context providers: auth, notes, theme (localStorage-backed)
  notes/                Dashboard shell and note editor
  auth/                 Auth screen and auth guard
  marketing/, ui/       Header, button, theme toggle
lib/
  prisma.ts             Prisma client singleton (not imported anywhere yet)
  auth.ts               Placeholder requireUser() returning a demo user (not imported anywhere yet)
  mock-data.ts          Early sample data (not imported anywhere yet)
prisma/schema.prisma    Planned PostgreSQL schema
tests/e2e/              Playwright smoke tests
```

State flows from the three context providers to the pages. The providers read and write `localStorage` keys such as `noteskeeper-notes`, `noteskeeper-categories` and `noteskeeper-shares`.

## Tech stack (as used)

- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS 3, `lucide-react`, `clsx`
- Playwright (`@playwright/test`) for end-to-end smoke tests

These are listed in `package.json` but not used yet:

- `@prisma/client` and `prisma`: the schema exists, but there are no queries.
- `next-auth`
- `zod`
- an unrelated `git` package

## Data model (planned, not connected)

`prisma/schema.prisma` defines 4 models and 2 enums for PostgreSQL.

Models:

- `User`: name, unique email and username, password hash, theme preference.
- `Note`: title, content, archived flag, owner, optional category.
- `Category`: name, colour and owner. A name must be unique per owner.
- `SharedNote`: a note shared with a user, with a permission. Each note can be shared with a given user only once.

Enums:

- `ThemePreference`: `LIGHT`, `DARK`, `SYSTEM`
- `SharePermission`: `VIEW`, `EDIT`

Deleting a user deletes their notes, categories and shares. Deleting a category leaves its notes uncategorised.

## Setup and running locally

```bash
npm install
npm run dev          # http://localhost:3000
```

No database or environment variables are needed to run the prototype.

`.env.example` lists the variables planned for the backend (names only): `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`.

Other scripts: `build`, `start`, `lint`, `prisma:generate`, `prisma:migrate`, `test:e2e`.

## Tests

`tests/e2e/app-smoke.spec.ts` contains 3 Playwright smoke tests:

1. The landing page shows the primary call to action.
2. The auth page creates an account and opens the dashboard.
3. The dashboard redirects guests to auth.

Run them with `npm run test:e2e`. The last recorded run (`test-results/.last-run.json`) shows all 3 failing on timeouts, so they need fixing.

## Deployment

There is no deployment set-up yet: no `vercel.json`, Dockerfile or CI workflow.

## Status, limitations and next steps

This is a **prototype**, not a finished app.

Limitations:

- **The authentication is not secure.** Passwords are stored and compared in plain text in `localStorage`. It is for demonstration only.
- Data lives in one browser only. Sharing works only between accounts created in the same browser.
- The Prisma schema, `lib/prisma.ts`, `lib/auth.ts` and `lib/mock-data.ts` are not wired into the app.
- The Playwright smoke tests currently fail.
- Two leftover build folders (`.next.broken-*`) and `test-results/` are committed and should be removed and ignored.

Next steps:

1. Replace the mock sign-in with real authentication (for example NextAuth credentials with hashed passwords, or a hosted provider).
2. Connect PostgreSQL through Prisma. Add route handlers or server actions for note, category and share CRUD, and check permissions on the server.
3. Move the context providers from `localStorage` to the API.
4. Fix the 3 smoke tests. Then add Playwright coverage for notes CRUD, theme persistence and sharing permissions.
5. Remove unused dependencies (`git`, and `zod` and `next-auth` until they are used). Add deployment (for example Vercel) and CI.
