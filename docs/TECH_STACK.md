# Tech Stack & Architecture

## 1. Stack

| Layer | Choice | Version / Notes |
|---|---|---|
| UI | **React** | 19.x (keep) |
| Build | **Vite** | 8.x (keep) |
| Styling | **Tailwind CSS** | v4 via `@tailwindcss/vite`; tokens in `@theme`, semantic vars for theming |
| Routing | **React Router** | 7.x (`<BrowserRouter>` + `<Routes>` with lazy routes in `src/App.jsx`) |
| Icons | **lucide-react** | keep |
| Backend | **Supabase** | Auth, Postgres, Row Level Security, Edge Functions, Storage (avatars) |
| Supabase client | `@supabase/supabase-js` v2 | anon key in client; service role only in Edge Functions |
| Server state | **TanStack Query** v5 | caching, optimistic updates for commits/tasks, invalidation on auth change |
| Forms/validation | **react-hook-form** + **zod** | commit composer, onboarding, path forms |
| Dates | **date-fns** | local-day boundaries using profile timezone |
| Charts | **Recharts** or hand-rolled SVG | prefer hand-rolled SVG for heatmap/momentum; Recharts only for stats page |
| Toasts | **sonner** | themed with tokens |
| Motion | **motion** (framer-motion successor) or CSS | CSS preferred; `AnimatedEntrance` can be rewritten with CSS |
| Export image | **html-to-image** | Wrapped PNG download + OG preview |
| Fonts | **Fontsource** npm packages | `@fontsource-variable/inter-tight`, `@fontsource/geist-sans`, `@fontsource/geist-mono` (self-hosted, no Google Fonts request) |
| Testing | `node --test` + Playwright | API handlers + shared SEO builders in `tests/api-*.test.js` and `src/lib/*.test.js`; e2e in `tests/public.spec.js` |
| Lint | ESLint 10 flat config | keep existing config |
| Deploy | **Vercel** | SPA + Edge API rewrites in `vercel.json` (`/u/:username`, `/u/:username/wrapped/:period`, `/sitemap.xml`, `/api/og/*`); env vars for Supabase |
| GitHub data | GitHub REST API | `/users/:username/events/public` -> contribution approximation, `/users/:username` profile; optionally GraphQL with OAuth token for exact contributions |

Do **not** add: Redux/Zustand global stores for server data (TanStack Query owns it), heavy UI kits (MUI/Chakra), CSS-in-JS, Next.js migration in v1.

## 2. Environment Variables

Client (`VITE_` prefixed, in `.env.local`):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_APP_URL` (e.g. `http://localhost:5173` / `https://levelgit.vercel.app`)

Supabase Edge Function secrets (set via `supabase secrets set`):
- `SUPABASE_SERVICE_ROLE_KEY` (auto-injected in hosted functions)
- `GITHUB_TOKEN` (optional; raises GitHub API rate limit from 60/h to 5000/h)
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` (only if using GitHub OAuth for token-based contribution fetching)

Never prefix secrets with `VITE_`. Never commit `.env.local`.

## 3. Repository Structure (target)

```text
src/
  app/                    # router, providers (QueryClient, Auth, Theme, Toast)
  components/
    ui/                   # Button, Input, Card, Modal, Badge, Pill, EmptyState, Skeleton
    layout/               # AppShell, SideRail, MobileTabBar, PublicHeader
    commits/              # CommitRow, CommitComposer, CommitStamp, EvidenceInput, TagPicker
    dashboard/            # MomentumBar, ResumeCard, TodayCommits, QuickTimer
    heatmap/              # ContributionGraph, HeatCell, HeatLegend
    skills/               # SkillCard, SkillLevelBar, SkillPicker
    wrapped/              # WrappedCard, WrappedExport
  features/               # per-domain hooks + api calls (commits, skills, github, wrapped)
  lib/                    # supabase.ts, queryClient.ts, dates.ts, hash.ts, utils.ts
  pages/
    Landing.tsx           # / (public)
    Auth.tsx              # /login (magic link + GitHub OAuth)
    Onboarding.tsx        # /onboarding
    Today.tsx             # /today (dashboard, authed)
    Commits.tsx
    Focus.tsx
    Paths.tsx
    Skills.tsx
    Stats.tsx
    Wrapped.tsx
    Settings.tsx
    PublicProfile.tsx     # /u/:username
  styles/                 # index.css tokens, theme utilities
supabase/
  schema.sql
  functions/
    sync-github/          # fetch + cache GitHub activity
    og-profile/           # optional: dynamic OG image metadata edge route
```

## 4. State & Data Flow

- **Auth**: `supabase.auth.getSession()` + `onAuthStateChange` -> AuthProvider context `{ user, session, profile, loading }`.
- **Server data**: TanStack Query hooks in `src/features/*` (`useCommits`, `useSkills`, `useMomentum`, `useGithubActivity`, `useWrapped`). Mutations invalidate related keys and update cache optimistically.
- **Theme**: `theme` in localStorage + `data-theme` attr on `<html>`; default light; respects `prefers-color-scheme` on first visit.
- **Local-only prefs** (timer running state, short drafts, sidebar collapsed) stay in localStorage. Durable content is always in Postgres.
- **GitHub sync**: client calls Edge Function `sync-github` (with user JWT); function fetches GitHub public events and upserts `github_daily_activity` for the last 90 days; rate-limited per user (e.g. once per 15 min via `github_synced_at`). Contribution heatmap reads DB.
- **Wrapped**: computed client-side from commits/focus/skills for a date range (`getWeekRange`); exported with `html-to-image`.
- **Public profile**: unauthenticated route reads only public rows via RLS; renders commits, skills, heatmap, and wrapped link. `src/lib/profileSeo.js` is the single source for server (`api/u/[username].js`, `api/og/[username].js`) and client (`useProfileMeta`) metadata; DB failures return 503 + `Retry-After` (not cached, no `noindex`), private/missing/invalid returns 404 + `noindex`; CDN cache max ~3 min (`s-maxage=60, stale-while-revalidate=120`); `/sitemap.xml` pages public profiles above 5000 URLs; wrapped URLs are always `noindex`.

## 5. Auth Flows

- Email magic link (`signInWithOtp`) with `emailRedirectTo = ${VITE_APP_URL}/auth/callback`; handle session in callback route.
- GitHub OAuth (`signInWithOAuth({ provider: 'github' })`) — can return provider token for higher-rate API access; store minimal scopes (`read:user`).
- First login without profile onboarding -> redirect to `/onboarding` (username, display name, goal, initial skills, visibility).
- Route guards: `RequireAuth` wraps app shell routes; `RedirectIfAuthed` on landing/auth.

## 6. Security & RLS Rules

- All tables in `public` have RLS enabled. Public read allowed only when the owner's profile has `is_public = true` (see `supabase/schema.sql`).
- Client uses anon key only. Service-role operations live exclusively inside Edge Functions.
- Validate all URLs (https only) before storing evidence links; sanitize displayed text (React escapes by default; never `dangerouslySetInnerHTML` on user content).
- Username: 3–24 chars, lowercase `[a-z0-9_]`, immutable after onboarding except once (or via support) to avoid broken public links.
- Rate-limit commit creation client-side (`>= 15s` between commits) and GitHub sync server-side.

## 7. Performance & Quality Bar

- Lazy-load routes; code-split landing, wrapped export, charts.
- Skeleton states on every query; error boundary + retry on failed queries.
- Lighthouse mobile ≥ 90 performance / 100 accessibility / 100 best practices on Landing and Public Profile.
- Bundle budget: initial JS < 200 KB gzipped.
- Zero hardcoded colors outside token definitions; no inline styles except dynamic values (heatmap levels, progress width).
- Every interactive element has keyboard access + visible focus; respect reduced motion.

## 8. Scripts

```json
{
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview",
  "lint": "eslint .",
  "test": "node --test src/lib/*.test.js src/data/*.test.js src/features/paths/*.test.js tests/api-*.test.js",
  "test:e2e": "playwright test",
  "typecheck": "tsc --noEmit"
}
```

TypeScript is recommended for the rebuild (`strict: true`). Migrate progressively: new files `.ts/.tsx`; existing `.jsx` can be converted as touched. Keep `AllowJs` enabled during transition or convert all in phase 1.
