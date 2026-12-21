# LevelGit — Git tracks your code. LevelGit tracks the developer.

> A public learning journal that turns developer growth into version-controlled commits. Log what you learned, attach evidence, let skills level up from real commits, and share your progress.

[![Live App](https://img.shields.io/badge/live-app-success.svg?style=flat-square)](https://levelgit.vercel.app)
[![Built With](https://img.shields.io/badge/built%20with-React%2019%20%2B%20Tailwind%20v4%20%2B%20Supabase-blue.svg?style=flat-square)](https://levelgit.vercel.app)

## Screenshots

| Landing (light) | Sample profile (light) |
| --- | --- |
| ![Landing page](docs/screenshots/landing-light.png) | ![Sample public profile](docs/screenshots/profile-sample-light.png) |

| Wrapped recap (dark) | Landing (dark) |
| --- | --- |
| ![Wrapped recap](docs/screenshots/wrapped-sample-dark.png) | ![Landing page in dark mode](docs/screenshots/landing-dark.png) |

## What is LevelGit?

Most developer productivity tools are private habit trackers with streaks that punish you for missing a day. LevelGit treats your learning like a codebase:

- **Commits** — every session is a commit: what you learned, what you built, optional evidence (GitHub commit/PR, live URL), and skill tags.
- **Momentum, not guilt** — GitHub activity can fill the graph; momentum/freezes are designed to avoid reset punishment.
- **Skills that level up** — tags roll up into levels and XP based on real commits.
- **Proof in public** — opt-in public profile, wrapped recap card (PNG export), and an embeddable README widget.
- **Focus timer + paths** — deep-work timer that ends in a commit, plus learning paths with milestones.

## Current status (v2 rebuild)

- ✅ **Phase 0** — design system (paper & ink + dark mode), fonts, UI primitives, app shell, landing.
- ✅ **Phase 1** — Supabase auth (magic link + GitHub OAuth), route guards, onboarding, schema/RLS, `sync-github` edge function.
- ✅ **Phase 2** — commit composer + timeline/dashboard core loop.
- ✅ **Phase 3** — focus timer, paths, skills, stats.
- ✅ **Phase 4** — public profile, settings/share, wrapped recap, README widget, OG/referral plumbing.
- 🚧 **Phase 5** — polish/testing/launch (lazy routes, a11y/perf pass, unit tests expanded; responsive/E2E/deploy smoke still in progress).

See [`docs/BUILD_PLAN.md`](docs/BUILD_PLAN.md) for the full plan.

## Tech Stack

| Layer | Choice |
|---|---|
| UI | React 19, Vite 8 |
| Styling | Tailwind CSS v4 with semantic design tokens |
| Routing | React Router 7 |
| Backend | Supabase (Auth, Postgres + RLS, Edge Functions, Storage) |
| Data fetching | TanStack Query |
| Forms | react-hook-form + zod |
| Fonts | Inter Tight, Geist Sans, Geist Mono (self-hosted via Fontsource) |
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
2. In **Authentication → URL Configuration**, set Site URL and add `http://localhost:5173/auth/callback` (plus your production `/auth/callback`).
3. Optional: deploy GitHub sync function — see [`supabase/functions/README.md`](supabase/functions/README.md).

## Scripts

```bash
npm run dev      # local dev server
npm run lint     # ESLint
npm run test     # Node tests (utils/schemas/widget/wrapped)
npm run build    # production build
npm run preview  # preview production build
```

## Live

👉 **[https://levelgit.vercel.app](https://levelgit.vercel.app)**
