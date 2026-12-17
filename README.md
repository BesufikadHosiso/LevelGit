# LevelGit — Git tracks your code. LevelGit tracks the developer.

> A public learning journal that turns developer growth into version-controlled commits. Log what you learned, attach evidence, let skills level up from real commits, and share your progress.

[![Live App](https://img.shields.io/badge/live-app-success.svg?style=flat-square)](https://levelgit.vercel.app)
[![Built With](https://img.shields.io/badge/built%20with-React%2019%20%2B%20Tailwind%20v4%20%2B%20Supabase-blue.svg?style=flat-square)](https://levelgit.vercel.app)

## What is LevelGit?

Most developer productivity tools are private habit trackers with streaks that punish you for missing a day. LevelGit treats your learning like a codebase:

- **Commits** — every session is a commit: what you learned, what you built, optional evidence (GitHub commit/PR, live URL), and skill tags.
- **Momentum, not guilt** — auto-imported GitHub activity fills the graph; freezes cover missed days instead of resetting everything.
- **Skills that level up** — tags roll up into levels and XP based on real commits.
- **Proof in public** — opt-in public profile, weekly Dev Wrapped card, and an embeddable README widget.
- **Focus timer + paths** — deep-work timer that ends in a commit, plus learning paths with milestones.

## Status

This repository is mid-rebuild ("Editorial Commit" v2):

- ✅ **Phase 0** — new design system (paper & ink light theme + dark mode), fonts, UI primitives, app shell, public landing page.
- ✅ **Phase 1** — Supabase backend wiring: magic-link + GitHub auth, route guards, onboarding, schema with RLS, and the `sync-github` edge function.
- ⏳ **Phases 2–5** — commit composer + timeline, dashboard, focus/paths/skills, public profile, Wrapped, tests, launch polish. See [`docs/BUILD_PLAN.md`](docs/BUILD_PLAN.md).

## Tech Stack

| Layer | Choice |
|---|---|
| UI | React 19, Vite 8 |
| Styling | Tailwind CSS v4 with semantic design tokens |
| Routing | React Router 7 |
| Backend | Supabase (Auth, Postgres + RLS, Edge Functions, Storage) |
| Data fetching | TanStack Query |
| Forms | react-hook-form + zod |
| Fonts | Instrument Serif, Geist Sans, Geist Mono (self-hosted via Fontsource) |
| Deploy | Vercel |

## Project Docs

- [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md) — idea, audience, MVP scope
- [`docs/RESEARCH.md`](docs/RESEARCH.md) — community signals + visual inspiration
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — color tokens, type scale, components
- [`docs/TECH_STACK.md`](docs/TECH_STACK.md) — architecture and conventions
- [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) — tables, RLS, XP/level rules
- [`docs/BUILD_PLAN.md`](docs/BUILD_PLAN.md) — phased roadmap
- [`AGENTS.md`](AGENTS.md) — rules for contributors / AI agents

## Local Setup

```bash
git clone https://github.com/BesufikadHosiso/LevelGit.git
cd LevelGit
npm install
cp .env.example .env.local   # add VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
npm run dev
```

Supabase setup:

1. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
2. In **Authentication → URL Configuration**, set Site URL and add `http://localhost:5173/auth/callback` (plus `https://levelgit.vercel.app/auth/callback` for production).
3. Optional — deploy the GitHub sync function: see [`supabase/functions/README.md`](supabase/functions/README.md).

## Live

👉 **[https://levelgit.vercel.app](https://levelgit.vercel.app)**
