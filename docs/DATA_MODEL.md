# Data Model (Supabase / Postgres)

SQL source of truth: [`supabase/schema.sql`](../supabase/schema.sql). This doc explains intent.

## 1. Entity Overview

```text
auth.users 1──1 profiles
profiles 1──* skills
profiles 1──* commits
commits *──* skills            (commit_skills)
profiles 1──* focus_sessions   (optionally linked to a commit)
profiles 1──* paths 1──* path_steps (optionally linked to a commit)
profiles 1──* github_daily_activity
```

## 2. Tables

### `profiles`
One row per auth user. `id` = `auth.users.id`.
- `username` (unique, lowercase, 3–24 chars `[a-z0-9_]`) — public handle.
- `display_name`, `avatar_url`, `bio`, `goal`.
- `github_username` — used for activity import.
- `referred_by` — public handle captured from `?ref=username`, stored at onboarding; nullable and validated as a username.
- `is_public` (default false) — gates public reads of commits, skills, GitHub activity.
- `onboarded` (default false) — set true when the user finishes `/onboarding`; route guards use it to choose between `/onboarding` and `/today`.
- `timezone` (IANA string, default `UTC`) — day boundary for heatmap/momentum.
- `github_synced_at` — rate-limit marker for sync edge function.
- `created_at`, `updated_at`.

Created automatically by trigger `handle_new_user` on `auth.users` insert with a generated username (email prefix + 4-char suffix). User customizes in onboarding.

### `skills`
Per-user tags. `name` unique per user (case-insensitive), `slug`, optional `color_key` from a fixed palette enum (`accent|indigo|moss|amber|ink`) for future use. XP/level derived from linked commits via `src/lib/levels.js` (see Section 5).

### `commits`
The atomic learning entry.
- `id`, `user_id`, `short_hash` (6 hex chars from uuid, set by trigger).
- `title` (required, ≤ 140 chars), `insight` (what I learned), `built` (what I shipped).
- `evidence_url`, `evidence_label` (nullable; https only validated client-side).
- `duration_minutes` (0–600), `energy` (`low|medium|high`, nullable).
- `committed_at` (timestamptz, defaults now; user can backdate up to 30 days).
- `created_at`, `updated_at`.

### `commit_skills`
Join table `(commit_id, skill_id)` PK both. Cascades on delete.

### `focus_sessions`
- `id`, `user_id`, `started_at`, `ended_at`, `duration_minutes`, `commit_id` (nullable FK, `on delete set null`), `created_at`.
- A timer completion creates a session; if the user completes the composer, link the resulting commit.
- The running timer is a local draft (`localStorage`) with absolute `startedAt` / `endAt` timestamps. Background tabs, hidden windows, and reloads reconcile against wall-clock time instead of counting interval ticks.

### `paths` / `path_steps`
- `paths`: `id`, `user_id`, `title`, `description`, `target_date`, `status` (`active|completed|archived`), timestamps.
- `template_id` + `template_level` (`beginner|intermediate|advanced`) identify a read-only official path template the user chose to follow. They are nullable; rows without them are custom paths. Joining reuses one row per user/template/level and can reopen an archived or completed row.
- `path_steps`: `id`, `path_id`, `title`, `notes`, `position`, `done`, `completed_at`, `commit_id` nullable FK. Order by `position`, `created_at`, `id`. Deletes leave gaps in `position`; gaps are harmless. Reorders and inserts use `public.reorder_path_steps(p_path_id uuid, p_ordered_ids uuid[])` to renumber dense `0..n-1` in one atomic call.
- `resource_url` + `resource_label` hold the first-party documentation link for each official step (https only, validated client-side). Custom steps may add their own optional resource.
- Official templates live in `src/data/officialPaths.js`; they are cloned into the user's own `paths` / `path_steps` rows so progress, commit links, leaving, and rejoining stay private to that user.

### `github_daily_activity`
- PK `(user_id, date)`, `contribution_count` int, `synced_at`.
- Written only by `sync-github` Edge Function (service role); readable by owner, or publicly when profile `is_public`.

## 3. Views / Derived Data

- `public_profiles` view: exposes only safe public columns from profiles where `is_public = true`.
- `skill_levels` view (or SQL function): per user+skill: `commit_count`, `total_minutes`, `xp`, `level`, `last_committed_at`.
- `momentum`: derived client-side from active days + `freeze` rule (see below).

## 4. Momentum & Freeze Rules

- **Active day**: a day with ≥ 1 commit or focus session (≥ 10 min) in the profile's timezone.
- **Freeze credits**: 2 at start, +1 per 7 consecutive active days, max 3 stored.
- **Missed day handling**: each fully missed day after an activity run starts consumes 1 freeze; if freezes run out, momentum pauses but history and levels are untouched. Today is never penalized while it is still in progress. No red UI; copy: "Momentum paused — your history is safe."
- **Where it lives**: v1 computes momentum deterministically client-side (`src/lib/momentum.js`) from the last 365 days of commits, focus sessions (≥ 10 min), and `profiles.momentum_started_on`. The columns `freeze_credits` and `last_active_on` exist in `profiles` as optional denormalized caches for later, but are not written yet.

## 5. XP / Level Formula (v1)

- Commit XP = `25 + min(duration_minutes, 120) / 4` (6–55 XP). Evidence attached = +10 XP.
- Level thresholds: L1 0, L2 60, L3 150, L4 300, L5 600, L6 1000, L7 1600, L8 2500, L9 4000, L10 6500. Level = highest threshold ≤ XP.
- Overall developer level = level from total XP across all commits, shown on profile card.

## 6. RLS Policy Summary

| Table | SELECT | INSERT / UPDATE / DELETE |
|---|---|---|
| profiles | own row OR `is_public = true` | own row only |
| skills | own OR owner's profile public | own only |
| commits | own OR owner's profile public | own only |
| commit_skills | if parent commit visible | if parent commit is owned |
| focus_sessions | own only | own only |
| paths / path_steps | own only | own only |
| github_daily_activity | own OR owner's profile public | owner select only; writes via service role edge function |

Helper function `public.is_public_profile(uid uuid)` is `security definer` with `search_path = public` to avoid recursive RLS on profiles. Keep policies in schema.sql authoritative.

### `public.reorder_path_steps(p_path_id uuid, p_ordered_ids uuid[])`

`security invoker`, `search_path = public`. Locks the parent path with `for update` only when `user_id = auth.uid()`, verifies `p_ordered_ids` is a permutation of that path's step ids, renumbers `position` to `0..n-1`, bumps `paths.updated_at`, and returns the ordered steps. `execute` revoked from `public`/`anon` and granted only to `authenticated`; another authenticated user cannot lock someone else's path because RLS on `paths` hides it. Verify access with `supabase/migrations/20261225_reorder_path_steps.verify.sql`.

## 7. Queries to Support

- Dashboard: today's commits (user tz), last 30 active days, momentum/freeze state, last commit for resume card, active path + next undone step, skills summary.
- Commits page: paginated (20/page, keyset on `committed_at`), filter by skill_id / date range / text search (`ilike` on title/insight/built), sorted newest first.
- Public profile: profile by username, commits (limit 50), skills with levels, github activity last 365 days. Public profile, wrapped, and widget time totals come from public commits; `focus_sessions` rows remain owner-only and are not exposed through RLS.
- Wrapped: commits + focus sessions + commit_skills for date range; top 3 skills by commits, busiest weekday, total focus minutes, standout commit (longest duration or with evidence).
