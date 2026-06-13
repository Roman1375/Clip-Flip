# FlipClip

Record your screen, upload, and share videos with auto-generated transcripts. Built on the Next.js App Router with Supabase Storage and a Postgres metadata layer.

<img width="956" height="717" alt="image" src="https://github.com/user-attachments/assets/58d08a58-06b0-48aa-bfc5-645d1fe7df53" />

## Tech Stack

- **Framework** — Next.js 15 (App Router, Turbopack) · React 19 · TypeScript
- **Styling** — Tailwind CSS v4 · `clsx` + `tailwind-merge`
- **Auth** — Better Auth (email/password + Google OAuth)
- **Database** — Postgres via Drizzle ORM (`postgres` driver)
- **Storage** — Supabase Storage (signed upload URLs)
- **Transcription** — AssemblyAI (WEBVTT, cached)
- **Security** — Arcjet (shield, bot detection, rate limiting)
- **i18n** — next-intl (English + Ukrainian, default `uk`)
- **Icons** — lucide-react

## Quick Start

```bash
# 1. Clone the repository
git clone <your-repo-url> flipclip
cd flipclip

# 2. Install dependencies
npm install

# 3. Configure environment (see below)
cp .env.example .env

# 4. Run the dev server
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

> **Note:** The production `build` type-checks and lints as part of the pipeline — a green `npm run build` means types and ESLint are clean.

### Database

```bash
# Generate a migration from the schema
npx drizzle-kit generate --name <name>

# Apply migrations
npx drizzle-kit migrate
```

## Environment Variables

```env
# App
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Database (Postgres pooler URL)
DATABASE_URL=

# Supabase Storage
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=          # server-only — signed uploads + deletes

# Auth (Better Auth)
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Services
ARCJET_API_KEY=
ASSEMBLYAI_API_KEY=                 # required for transcription
```

> **Security:** `SUPABASE_SERVICE_ROLE_KEY` is server-only. The `videos` bucket has **no anon write policies** — all uploads go through signed URLs. Never expose the service-role key to the browser.

## Project Structure

```
.
├── app/                # App Router — routes, layouts, API
│   ├── (auth)/         # Sign-in flow
│   ├── (root)/         # Home, upload, video & profile pages
│   ├── api/auth/       # Better Auth + Arcjet handler
│   └── layout.tsx      # Root layout + i18n provider
├── components/         # UI: player, recorder, navbar, uploaders
├── lib/                # Server actions, auth, Supabase, hooks, utils
│   ├── actions/        # "use server" data access (video, user)
│   └── hooks/          # Screen recording, file input
├── drizzle/            # Schema, DB client, SQL migrations
├── i18n/               # next-intl config (cookie-based locale)
├── messages/           # en.json · uk.json translation catalogs
├── public/             # Static assets, icons, images
└── middleware.ts       # Arcjet + optimistic auth cookie check
```
