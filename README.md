# DevTrack

**DevTrack** is a guided, phase-gated Software Development Life Cycle (SDLC) web application designed for solo developers, engineering teams, and CS students so they never lose track of what comes next in a software project.

## Tech Stack
- **Framework:** Next.js (App Router) + TypeScript
- **Styling & UI:** Tailwind CSS + `shadcn/ui` + `lucide-react`
- **Backend, Auth & Storage:** Supabase (PostgreSQL + RLS, Email/Password + GitHub/Google OAuth, Storage)

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project settings.

3. **Provision database & storage**
   Execute `supabase/schema.sql` in your Supabase SQL Editor. This creates the normalized 3NF tables (`projects`, `project_steps`, `requirements`, `wbs_tasks`, `test_cases`, `defects`, `change_logs`), Row-Level Security policies, and the `project-assets` storage bucket.

4. **Configure OAuth providers (optional)**
   In Supabase Auth → URL Configuration, add `http://localhost:3000/auth/callback` to Redirect URLs and enable GitHub / Google providers as needed.

5. **Run the development server**
   ```bash
   npm run dev
   ```

## Documentation
- Product Requirements & 4-Sprint Roadmap: [`docs/PRD.md`](docs/PRD.md)
- PostgreSQL Schema & RLS Policies: [`supabase/schema.sql`](supabase/schema.sql)
