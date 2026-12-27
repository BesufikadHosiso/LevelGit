# Build Plan — Rebuild LevelGit from Scratch

Work top to bottom. Each phase ends with something demoable and (after phase 1) merged to `main`. Keep docs as source of truth; update them when a decision changes.

## Phase 0 — Foundation (design tokens + shell) — ✅ DONE

- [x] Install deps: `@supabase/supabase-js @tanstack/react-query react-hook-form zod date-fns sonner html-to-image @fontsource-variable/inter-tight @fontsource/geist-sans @fontsource/geist-mono`
- [x] Add Fontsource imports in `src/main.jsx`; remove Syne/DM Sans/JetBrains/Google Fonts links from `index.html`.
- [x] Replace `src/index.css` with semantic tokens from `docs/DESIGN_SYSTEM.md` (light + dark via `[data-theme="dark"]`), Tailwind v4 `@theme` mapping, base styles, focus ring, reduced-motion rules, graph-paper utility.
- [x] Add `ThemeProvider` (System/Light/Dark preference, localStorage override, `data-theme` on `<html>`) + `public/theme-init.js` to avoid flash.
- [x] Rebuild `ui/` primitives: Button, Input, Textarea, Card, Badge, Pill, Modal, EmptyState, Skeleton, Spinner — tokens only.
- [x] New `AppShell` (desktop side rail + mobile top bar/tab bar) replacing v1 Layout/SideBar/MobileHeader.
- [x] Delete/replace v1 neon scrollbar and hardcoded color classes (new shell + primitives; legacy v1 pages remain unused until their phase).

**Done when:** app boots with new tokens, empty placeholder routes render in light + dark, Lighthouse a11y passes on shell.

**Notes:** public landing is `/`; dashboard is `/today`; app routes (`/today`, `/commits`, `/focus`, `/paths`, `/skills`, `/stats`, `/wrapped`, `/settings`) share `AppShell`; `/login`, `/onboarding`, `/u/:username` use `PublicShell`. Landing and placeholders verified in headless Chrome light/dark desktop + mobile.

**Post-review polish (Apple HIG + Modern Web Guidance):**
- Apple HIG pass: rebuilt landing with a centered, single-purpose hero (one primary + one secondary CTA), one realistic commit specimen, three borderless feature columns, a public-profile preview, a quiet privacy band, and one closing CTA. Removed uppercase mono eyebrows, italic accent heading fragments, graph-paper backdrop, and the fake diff/dashboard collages.
- Login rebuilt as a calm centered auth card; `/u/:username` now renders a real sample profile for `/u/demo` (restyled placeholders elsewhere).
- Design tokens: light accent darkened to `#B93A18` and faint/muted/amber adjusted so text passes AA; semantic color roles documented (accent = actions/focus, indigo = links/progress, moss = success/activity, amber = freeze/warning).
- Shared UI: rem/clamp typography, sentence-case labels, 44px controls and press states (`motion-safe:active:scale`), skip links, per-route titles, forced-colors focus, native `<dialog>` modal, reduced motion handled with opt-in `motion-safe` rather than a global kill switch.
- Verified zero horizontal overflow at 320/360/390/768/1024/1440 on `/`, `/login`, `/u/demo`, `/u/nobody`, `/onboarding` in light and dark.

## Phase 1 — Backend (Supabase) — schema + auth done; edge deploy pending

- [x] Supabase project configured: `.env.local` has project URL + publishable key (`ovkwkyhffkxdpygqrrmb`).
- [x] Run updated `supabase/schema.sql` on the hosted project (legacy `profiles`/`skills`/`focus_sessions` cleanup guards; applied 2026-12-18).
- [x] Configure Auth redirect URLs: production site URL + callback, plus `http://localhost:5173/auth/callback`. Email provider is on by default; GitHub OAuth optional.
- [ ] Generate TS types — deferred: codebase is JS/JSX; reintroduce when migrating to TS.
- [x] `src/lib/supabase.js`, `AuthProvider`, `QueryClientProvider`, `RequireAuth`, `RequireOnboarding`, `RedirectIfAuthed`, `/auth/callback` route.
- [x] Login page: email magic link + GitHub OAuth button (`/login`).
- [x] Onboarding flow (`/onboarding`): username, display name, goal, skills, visibility, timezone -> updates profile + inserts skills, sets `onboarded = true`.
- [x] Protected route guards + sign out in sidebar.
- [x] Edge function written at `supabase/functions/sync-github/index.ts` — deploy with `supabase functions deploy sync-github --project-ref ovkwkyhffkxdpygqrrmb` (see `supabase/functions/README.md`).

**Done when:** can sign up, onboard, refresh, and see persisted profile; sync-github populates activity rows for a test username.

## Phase 2 — Core Loop (commit composer + timeline) — ✅ DONE

- [x] Commit composer modal: title, insight, built, evidence URL/label, duration, energy, skill tag picker (create-new inline), backdate (≤ 30 days).
- [x] Zod schema + react-hook-form; optimistic insert/update/delete via TanStack Query; commit stamp success state.
- [x] Timeline page `/commits`: commit rows, infinite load (20/page), filters (skill, date, search), edit/delete with confirm.
- [x] Dashboard `/today`: greeting, momentum bar, resume card, today's commits, quick-start timer, contribution heatmap (from GitHub rows + manual commit days).
- [x] Momentum/freeze util + tests (active day, freeze earn/consume, timezone) and XP/level util + tests.
- [x] Empty states with calm display headlines.

**Done when:** a new user can log a commit, see it in timeline and dashboard, edit/delete it, and revisit after reload.

**Notes:** `src/lib/{dates,momentum,levels,commits}.js` hold the pure logic; queries live in `src/features/{commits,skills,dashboard}/queries.js`. `/today` and `/commits` verified in headless Chrome (light/dark, desktop + mobile) with zero horizontal overflow at 320/360/390/768/1024/1440. Composer tested end to end against hosted Supabase: validation, optimistic insert, `short_hash` stamp, skill tagging. `QuickTimer` passes `?minutes=N` to `/focus`; the full Focus flow is Phase 3.

## Phase 3 — Focus, Paths, Skills

- [x] Focus page: 10/25/50 timer, energy-adaptive suggestion, running state, completion -> `focus_sessions` row + commit composer prefilled with duration and energy.
- [x] Timer state survives tab backgrounding (timestamp draft in `localStorage`, reconciled on render/visibility/focus/pageshow; natural and early finishes both save real elapsed time).
- [x] Paths page: create custom path, add/check/delete steps, link a commit to a step; dashboard resume card shows next step.
- [x] Official paths: 36 read-only templates across 12 technologies, each with beginner/intermediate/advanced steps linking only to first-party docs, guides, or specs. Users can preview, join, leave, and rejoin without losing step progress or commit links.
- [x] Skills page: skill cards with level/XP/progress, commit count, recent commits; skill create/rename/delete (merge duplicates? defer).
- [x] Stats page: totals, focus minutes chart, top skills, momentum strip and contribution calendar. Charts use text-first sorted bars rather than pie charts.
- [x] Persist timer draft/prefs locally (theme, timer minutes, energy check-in stay in local storage; durable content stays in Postgres).

**Done when:** focus -> commit flow works end to end; path step completion shows on dashboard; skill levels update after commit.

**Notes:** official templates are curated in `src/data/officialPaths.js`; joining clones them into per-user `paths` / `path_steps` rows carrying `template_id` and `template_level`. The new nullable columns and resource-link columns are in `supabase/schema.sql`; apply that migration to any existing database before using the Paths screen. All 166 curated official resource links returned HTTP 200 in a link audit.

## Phase 4 — Public Proof (profile, wrapped, widget)

- [x] Public profile route `/u/:username` (unauthenticated, RLS public reads): header, graph-paper hero, heatmap, momentum, skill levels, recent commits, links to wrapped.
- [x] Settings page: edit profile, avatar (Supabase Storage bucket `avatars`), visibility toggle, GitHub username + "Sync now", sign out, delete account.
- [x] Wrapped page `/wrapped`: week/month toggle, poster card 4:5, PNG download (`html-to-image`), copy share link; public view `/u/:username/wrapped/:period`.
- [x] Embeddable README widget: `/api/widget/:username.svg` or static SVG route showing level, momentum, top 3 skills; "Copy README snippet" in settings.
- [x] Per-profile OG meta tags (title/description/image) via Vercel edge (`api/u/[username].js`) using the shared `src/lib/profileSeo.js` builders, mirrored on the client by `useProfileMeta`.
- [x] Share/referral: `?ref=username` stored in localStorage and attached at onboarding.

**Done when:** a logged-out visitor can open a public profile, see live data, download a wrapped card; toggling private hides everything.

**Notes:** Public profile/wrapped data is read through Supabase RLS (`profiles.is_public = true`); `focus_sessions` remain owner-only, so public time totals use public commit durations. `/u/demo` stays a static sample because Landing links to it. The README widget is served by `api/widget/[username].svg.js` (Vercel) and local Vite middleware. Public SEO is served by `api/u/[username].js` (profile and wrapped), `api/og/[username].js`, and `api/sitemap.xml.js`, sharing metadata builders with client-side `useProfileMeta`; upstream DB errors return 503 + `Retry-After` with `no-store` (not cached, no `noindex`), private/missing return 404 + `noindex`, wrapped is always `noindex` with no homepage canonical, and CDN cache staleness is capped at ~3 minutes. Apply `profiles.referred_by` migration and deploy `sync-github` / `delete-account` before production use.

## Phase 5 — Polish, testing, launch

- [x] Responsive audit 360 / 768 / 1024 / 1440; public profile + wrapped at 360px. (Playwright checks 320–1440 on public routes; authenticated pages audited by code review + earlier manual passes.)
- [x] Keyboard + screen reader pass; aria-live for timer; focus trap in modals. (Native `<dialog>` provides focus containment/return; Playwright checks skip link + keyboard radio; timer has `role="status"`. Manual screen-reader pass with an actual SR is still recommended.)
- [x] Unit tests: momentum, XP/levels, date/timezone utils, zod schemas. E2E: public flows + a11y (signup -> onboard -> commit flow still needs test credentials).
- [x] Error/empty/loading states everywhere; offline-friendly error toast.
- [x] Performance: lazy routes, image sizes, bundle check (< 200 KB gz initial). (Route-level code splitting; Lighthouse desktop 97 / mobile 66 with react-dom dominating TBT.)
- [x] Update README with new screenshots, product story, setup; update docs if anything changed.
- [ ] Deploy to Vercel + set env vars; run production smoke test. (Checklist in `docs/DEPLOYMENT.md`; needs Vercel/Supabase credentials.)

## Later (do not build in v1)

Follows, likes, comments, leaderboards, teams/study groups, AI summaries/auto-tagging, native app, job board, public API.

## UI improvement pass (2026-12-22) — in progress

Context read: `AGENTS.md`, `docs/PROJECT_BRIEF.md`, `docs/DESIGN_SYSTEM.md`, `docs/TECH_STACK.md`, `docs/BUILD_PLAN.md`. Modern Web Guidance consulted (forms/menu/dialog/accessibility + responsive-design/css-layout/form-factor-adaptation) before UI changes.

Conflicts/notes:
- "A day is active if it has at least one commit" conflicts with current momentum logic/tests that also count focus sessions >=10 min as active. Following the requested definition (commit-only) and updating tests; freeze rules unchanged.
- "Keep Momentum on Today only and Contributions on Stats only" removes ContributionHeatmap from Today (and from no other page) and removes MomentumBar from Stats. Dashboard still computes momentum for resume context? no UI change beyond removal.
- "Remove cards inside cards" applied where safe (Stats summary/Skill summary become flat sections; chart/skill cards keep single-card container). Did not restructure data models.
- Skills: Python showing 25 XP with 0 commits is caused by `baseline_xp` (start level) set at skill creation; this is intended. UI will explain it and XP is not erased.
- Focus time differs because Stats totals focus-session minutes (`focus_sessions`) while Skills totals commit-tagged minutes (`commits.duration_minutes` per skill). Will label both clearly ("Focus session time" vs "Commit time tagged to this skill") and keep one shared formatter.

### Phase 1 — Check and fix bugs
- [x] Shared `isActiveDay`/active-date logic: active day = >=1 commit. Momentum and Contributions use it. Freeze rules unchanged.
- [x] Focus energy choice sets session length (Medium = 25 min) while still letting user change it.
- [x] Skills: explain baseline/start-level XP (e.g. Python 25 XP, 0 commits) in UI; do not erase saved XP.
- [x] Focus time mismatch: clarify/align Stats vs Skills definitions with clear labels (or one definition).

### Phase 2 — Remove repetition
- [ ] Today: keep only header "Log a commit" button; remove other log commit buttons.
- [ ] Keep Momentum on Today only and Contributions on Stats only.
- [ ] Stats: remove "Leading Skill" badge.

### Phase 3 — Design
- [ ] One main orange button per screen (header buttons stay as they are). Other actions gray/text only.
- [ ] Move Edit/Delete/Leave into "⋯" menu. Confirm before Delete or Leave.
- [ ] One clear selected style for segmented controls/choices.
- [ ] Remove cards inside cards; separate with spacing.
- [ ] Use monospace only for commit IDs.
- [ ] Spacing 8/16/24/32px; radius 12px cards, 8px buttons.
- [ ] Content text sizes: 13, 15, 20, 32px.
- [ ] Orange for actions, green for activity, gray for everything else.
- [ ] Make small gray text readable in both light and dark themes.

### Phase 4 — Layout and text
- [ ] Same content width and left edge on all pages.
- [ ] Stats: keep focus time on one line.
- [ ] Add right padding to Contributions grid.
- [ ] Add weekday letters to Momentum.
- [ ] "active" becomes "Active".
- [ ] "Ranked by verified experience... across all repositories" becomes "XP from your tagged commits".
- [ ] Remove "Deep work sessions tracked in the selected time range".

## Guardrails for the rebuild

- Never reintroduce old dark-neon tokens or hardcoded colors; all visuals through tokens in `docs/DESIGN_SYSTEM.md`.
- Every table has RLS + tests for public vs private reads.
- The core loop is: **capture (timer/GitHub) -> commit (meaning + evidence) -> level/momentum -> share**. Anything that doesn't strengthen this loop is out of scope.
- If a feature needs a new table or public read, update `DATA_MODEL.md` + `schema.sql` in the same change.
