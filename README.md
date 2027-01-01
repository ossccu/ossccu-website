# OSSCCU Platform

The official web platform for the **Open Source Software Community at City University (OSSCCU)** — built for showcasing student open-source projects, managing workshops and bootcamps, highlighting the Convenor Committee and contributors, and providing developer portfolios.

Live site: [https://ossccu.pro.bd/](https://ossccu.pro.bd/)

## Features

- **Multi-Page App Router Platform:** Dedicated pages for Home (`/`), Projects (`/projects`), Events (`/events`), About & Committee (`/about`), Contact (`/contact`), Privacy Policy (`/privacy`), and Terms (`/terms`).
- **Project Showcase:** Category filters, live search, live GitHub stats, clone command copy, bookmarking, and featured home-page curation.
- **Events (Workshops & Bootcamps):** Upcoming, ongoing, and past workshops and bootcamps with registration links.
- **Authentication & Onboarding:**
  - Email + password signup with email confirmation link verification.
  - GitHub & GitLab OAuth sign-in via Supabase Auth.
  - First-time OAuth onboarding gate (`/onboarding`) collecting Student ID, Batch (`1–100`), and Department.
  - Manual email signups capture those details during registration and go straight to `/dashboard`.
- **Member Dashboard (`/dashboard`) & Public Profiles (`/[username]`):**
  - Submit, edit, delete, and track project review statuses (`Approved`, `Pending`, `Rejected` with moderator feedback).
  - Pin up to 2 flagship projects and view bookmarked repositories.
  - Upload and crop circular profile avatars via Supabase Storage (`avatars` bucket).
  - Manage external coding & competitive programming handles (GitHub, GitLab, LinkedIn, Codeforces, LeetCode, HackerRank, CodeChef, Portfolio).
  - Student IDs remain strictly private and visible **only** inside the Admin Console.
  - Account Security (password change) and Danger Zone account deletion request workflow.
- **Admin Console (`/admin`):** Role-gated console for moderating project submissions (with rejection feedback), managing events, adding/editing/removing Convenor Committee & Assistant Organizing Secretaries, managing user roles & executive posts, and approving/rejecting deletion requests.
- **Builders of OSSCCU Carousel:** 3D contributor showcase powered by GitHub repository contributors (bots filtered out) and community profiles.
- **Rate-Limited Visitor Counter:** Persistent counter stored in `site_metrics` with a 30-minute per-device deduplication cookie (`ossccu_visitor_session`).

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Radix UI primitives + Lucide Icons
- **Database:** PostgreSQL + Drizzle ORM
- **Auth & Storage:** Supabase Auth (Email, GitHub, GitLab) + Supabase Storage (`avatars` bucket)
- **Utilities:** `react-easy-crop`, `sonner`, `zod`, `recharts`

## Project Structure

```text
ossccu-website/
├── docs/
│   ├── USER_GUIDE.md          # Feature guide for members & visitors
│   └── ADMIN_GUIDE.md         # Operations guide for admins & convenors
├── public/                    # Static assets (logo.png, etc.)
├── src/
│   ├── app/                   # Next.js App Router pages & API routes
│   │   ├── [username]/        # Public contributor profile pages
│   │   ├── about/             # Mission, vision, Convenor Committee
│   │   ├── admin/             # Admin moderation & management console
│   │   ├── api/               # REST endpoints (projects, events, users, committee, analytics, contributors)
│   │   ├── contact/           # Contact page
│   │   ├── dashboard/         # Member portfolio & account settings
│   │   ├── events/            # Workshops & bootcamps
│   │   ├── onboarding/        # First-time OAuth profile completion
│   │   ├── privacy/           # Privacy Policy
│   │   ├── projects/          # Full project catalogue
│   │   └── terms/             # Terms of Use & Community Guidelines
│   ├── backend/services/      # Server-side service layer (Drizzle + Supabase + GitHub)
│   ├── database/              # Drizzle DB connection, schema, and seed script
│   ├── frontend/              # Shared UI components, contexts, hooks, and types
│   └── lib/                   # Supabase client & shared validation helpers
├── schema.sql                 # Full PostgreSQL schema, triggers, storage policies & seed SQL
├── .env.sample                # Environment variable template
├── CONTRIBUTING.md            # Guide for open-source contributors
└── CODE_OF_CONDUCT.md         # Community behavior standards
```

## Getting Started

### Prerequisites
- Node.js 20+
- npm
- A Supabase project (PostgreSQL database, Auth, and Storage)

### Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ossccu/ossccu-website.git
   cd ossccu-website
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.sample` to `.env` (or `.env.local`) and fill in your Supabase credentials:
   ```bash
   cp .env.sample .env
   ```

4. **Set up the database:**
   Run the SQL statements in [schema.sql](schema.sql) inside your **Supabase Dashboard → SQL Editor** to create tables (`projects`, `events`, `users`, `site_metrics`, `committee_members`), the `handle_new_user()` trigger, and the `avatars` storage bucket policies.

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npx next build --webpack` | Production build using webpack |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the repository |
| `npx tsc --noEmit` | Run TypeScript type checking |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:seed` | Seed sample projects and events into PostgreSQL |

## Documentation

- [Member & Feature Usage Guide](docs/USER_GUIDE.md)
- [Admin Operations Guide](docs/ADMIN_GUIDE.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Privacy Policy](https://ossccu.pro.bd/privacy)
- [Terms of Use](https://ossccu.pro.bd/terms)

## Deployment Checklist

1. Set all environment variables from `.env.sample` in your hosting platform (e.g., Vercel).
2. Configure **Supabase → Authentication → URL Configuration** with your production **Site URL** (`https://ossccu.pro.bd`) and **Redirect URLs** (`https://ossccu.pro.bd/**`).
3. Configure **Custom SMTP** under **Supabase → Authentication → SMTP Settings** so verification emails do not hit free-tier rate limits.
4. Confirm GitHub/GitLab OAuth callback URLs point to `https://<project-ref>.supabase.co/auth/v1/callback`.
5. Enable Row Level Security (RLS) policies on all `public` tables before opening to the public.

## Contact

Have questions or want to collaborate? Visit the [Contact page](https://ossccu.pro.bd/contact) or open an issue on [GitHub](https://github.com/ossccu/ossccu-website/issues).
