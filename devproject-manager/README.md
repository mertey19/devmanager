# DevProject Manager

DevProject Manager is a production-style project management platform for developers who want one dashboard for software ideas, development progress, GitHub links, README readiness, tech stack decisions, todos, content plans, library notes, and launch analytics.

It is built for students, indie developers, portfolio builders, and content creators who share projects online.

## Features

- Email/password authentication with Supabase Auth
- Protected dashboard routes with session-aware middleware
- User-owned projects secured by Supabase Row Level Security
- Full CRUD for projects, todos, README checklist items, content plans, and library notes
- Project search, filtering, sorting, card view, and table view
- Project detail workspace with Overview, Todos, README Checklist, Content Plan, Library Notes, Analytics, and Export tabs
- Default README checklist for every new project
- Content templates for Instagram reels and carousel outlines
- Local “Generate Content Draft” button with no paid APIs
- Global content calendar with list/calendar views and quick status edits
- Global library notes page for educational carousel content
- Portfolio analytics with Recharts
- Markdown export for GitHub or portfolio summaries
- Dark-mode-first responsive UI with Tailwind CSS and Lucide React icons

## Screenshots

Screenshots placeholder:

- Landing page hero and dashboard preview
- Auth screens
- Main dashboard analytics
- Projects card/table view
- Project detail tabs
- Content calendar
- Markdown export

## Tech Stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS
- Supabase Auth and Postgres
- Supabase Row Level Security
- React Hook Form
- Zod
- Lucide React
- Recharts
- date-fns
- sonner
- next-themes

## Why I Built This

Developers often keep project ideas, GitHub repos, todos, README notes, launch plans, and short-form content drafts across Notion, phone notes, code comments, and random files. DevProject Manager brings those moving parts into one structured workflow so a project can move from idea to shipped portfolio asset.

## Installation

```bash
git clone <your-repo-url>
cd devproject-manager
npm install
```

## Environment Variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Never expose a Supabase service role key in this app. The client uses only the public anon key and relies on RLS for data isolation.

## Supabase Setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and fill in your public project URL and anon key.
3. Open the Supabase SQL editor.
4. Run `supabase/migrations/001_initial_schema.sql`.
5. Enable email/password auth in Supabase Auth settings.
6. Set your site URL and redirect URLs, for example:

```text
http://localhost:3000/auth/callback
```

The migration creates tables, indexes, triggers, profile creation on signup, RLS policies, and project `updated_at` handling.

## Database Schema

Core tables:

- `profiles`
- `projects`
- `todos`
- `readme_checklist_items`
- `content_plans`
- `library_notes`
- `activity_logs`

Every user-owned table stores `user_id` or references `auth.users`. RLS policies restrict reads, inserts, updates, and deletes to the authenticated owner. Child records also check that the referenced project belongs to the same user.

## Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npm run lint
npm run build
```

## Folder Structure

```text
devproject-manager/
  app/
    page.tsx
    layout.tsx
    globals.css
    (auth)/
    (app)/
    auth/callback/
  components/
    analytics/
    content/
    dashboard/
    layout/
    library-notes/
    projects/
    settings/
    ui/
  lib/
    supabase/
    validations/
    activity.ts
    exportMarkdown.ts
    utils.ts
  types/
    database.ts
    project.ts
  supabase/
    migrations/
      001_initial_schema.sql
```

## Markdown Export

The Export tab generates a Markdown summary with:

- project title and description
- problem and solution
- tech stack
- completed feature notes from todos
- GitHub and live demo links
- README checklist status
- content hooks
- library notes
- local generated reel draft

## Future Improvements

- AI-generated captions
- GitHub API integration
- README auto-analyzer
- Kanban board
- Team collaboration
- File attachments
- Image upload for screenshots
- Public portfolio page
- Notion export
- Instagram post scheduler integration

## License

MIT License. Use it, adapt it, and turn your projects into something worth showing.
