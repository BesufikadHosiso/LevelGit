# AGENTS.md — LevelGit rebuild

Read these before changing code or design:

1. `docs/PROJECT_BRIEF.md` — what we are building and why (public learning journal, Git metaphors, anti-guilt momentum).
2. `docs/DESIGN_SYSTEM.md` — "Editorial Commit" paper & ink aesthetic, tokens, fonts, component rules. **Mandatory** for any UI work.
3. `docs/TECH_STACK.md` — React 19 + Vite + Tailwind v4 + React Router 7 + Supabase + TanStack Query.
4. `docs/DATA_MODEL.md` and `supabase/schema.sql` — tables, RLS, XP formulas.
5. `docs/BUILD_PLAN.md` — phased plan; build in order.
6. `docs/RESEARCH.md` — why the idea and look were chosen.

Rules:

- Use semantic CSS tokens from `docs/DESIGN_SYSTEM.md` only. No hardcoded hex values, no reintroducing v1 dark-neon mint tokens (`.bg-night`, `.text-streak`, etc.).
- Fonts: Inter Tight (brand/display), Geist Sans (body/UI), Geist Mono (data/hashes/labels). No other families.
- System color scheme is the default; users can override System / Light / Dark in Settings. Resolved theme uses `[data-theme="dark"]`; both themes must work for every component.
- Server data goes through Supabase + TanStack Query; durable user content lives in Postgres, not localStorage (localStorage only for theme, timer/draft prefs, referral).
- Every new table needs RLS policies and matching update to `docs/DATA_MODEL.md` + `supabase/schema.sql`. Public reads require `profiles.is_public = true`.
- Never expose secrets with `VITE_` prefix. Service-role work goes in Supabase Edge Functions.
- Keep the core loop strong: capture (timer/GitHub) → commit (meaning + evidence) → level/momentum → share. Reject features outside v1 scope listed in `docs/PROJECT_BRIEF.md`.
- Accessibility: keyboard reachable, visible focus, AA contrast, respect `prefers-reduced-motion`.
- Before any UI/CSS/client-side JS change, use the `modern-web-guidance` skill (search the use case, retrieve the matching guide, and apply it). Verify layouts at 320px with no horizontal overflow; don't mask overflow with `overflow-x: hidden` on `html`/`body`.
- Existing v1 code in `src/` is the starting point and will be migrated per `docs/BUILD_PLAN.md`; do not assume it matches the new design.
- Run `npm run lint` and `npm run build` before claiming work is done.
