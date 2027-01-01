# Contributing to OSSCCU Website

Thank you for your interest in contributing to the **Open Source Software Community at City University (OSSCCU)** platform! Contributors of all experience levels are welcome.

## Ways to Contribute

- Fix bugs or polish responsive layouts
- Improve accessibility, SEO, or documentation
- Propose and implement new community features
- Review open pull requests and help other students

## Local Development Workflow

1. **Fork** the repository on GitHub and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/ossccu-website.git
   cd ossccu-website
   ```

2. **Create a branch** for your change:
   ```bash
   git checkout -b feat/short-description
   # or: fix/short-description, docs/short-description
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Set up environment variables:**
   Copy `.env.sample` to `.env` and fill in your own Supabase project credentials (never commit `.env`).

5. **Run the app locally:**
   ```bash
   npm run dev
   ```

## Before Opening a Pull Request

Please run these checks locally and ensure they pass with zero errors:

```bash
npm run lint
npx tsc --noEmit
npx next build --webpack
```

*(Or `npm run build` on macOS/Linux/standard environments.)*

## Pull Request Guidelines

- Keep PRs focused on a single issue or feature.
- Reference the related GitHub issue (e.g., `Fixes #12`).
- Include clear screenshots or screen recordings for UI changes (desktop & mobile when relevant).
- Never include API keys, service role keys, passwords, or personal Student IDs in commits, logs, or screenshots.
- Follow existing code conventions:
  - Pages & API routes live in `src/app/`
  - Shared UI components, contexts, hooks, and types live in `src/frontend/`
  - Database schemas live in `src/database/schema/`
  - Server-side service layer lives in `src/backend/services/`
  - Shared validation helpers live in `src/lib/validation.ts`

## Need Help?

Open a [GitHub Issue](https://github.com/ossccu/ossccu-website/issues) or reach out via the [OSSCCU Contact Page](https://ossccu.pro.bd/contact).
