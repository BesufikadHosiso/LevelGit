# Deployment & Launch Checklist

Deploy target: Vercel (static Vite build + `api/` Edge functions) and Supabase (Auth, Postgres, Storage, Edge Functions).

## 1. Supabase

- [x] `supabase/schema.sql` applied to the project (done manually in the SQL editor).
- [ ] Confirm Storage bucket `avatars` exists with its policies.
- [ ] Auth → URL Configuration: set Site URL to the production origin and add `https://<domain>/auth/callback` (plus `http://localhost:5173/auth/callback` for local work).
- [x] Edge functions `sync-github` and `delete-account` are deployed and responding (verified: they return `401 Invalid session` without a user JWT, not `404`).
- [ ] Set function secrets (e.g. `GITHUB_TOKEN`) with `supabase secrets set` if GitHub sync should have a higher rate limit.

## 2. Vercel

- [ ] Import the repo; framework preset Vite (build `npm run build`, output `dist`).
- [ ] Environment variables (Project → Settings → Environment Variables):
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY` (publishable key only; never a service-role key)
  - `VITE_APP_URL` (production origin, used for share/referral links)
  - Optional widget overrides: `SUPABASE_URL`, `SUPABASE_ANON_KEY`
- [ ] `vercel.json` keeps SPA rewrites, `/u/:username` and `/u/:username/wrapped/:period` → `/api/u/:username` (wrapped via `?wrapped=:period`), `/sitemap.xml` → `/api/sitemap.xml`, `/api/og/:username.png` → `/api/og/:username`, and `/api/widget/:username.svg` → `/api/widget/:username`.
- [ ] After deploying, submit `https://levelgit.vercel.app/sitemap.xml` in Google Search Console; verify `/u/<public-user>` returns 200 with name in `<title>` and `index, follow`, while `/u/<public-user>/wrapped/month` returns 200 with `noindex, nofollow` and a wrapped canonical (never homepage), and private/missing profiles return 404 + `noindex`.
- [ ] Redeploy after env changes (Vite inlines `VITE_*` at build time).

## 3. Production smoke test

- [ ] `/` and `/login` load in light and dark.
- [ ] Magic-link (and GitHub OAuth, if enabled) sign-in → onboarding.
- [ ] Create a commit from the dashboard; it appears on `/commits` after reload.
- [ ] Start a focus timer; alerts button appears; timer completes → chime + notification (grant permission first).
- [ ] Make the profile public → `/u/<username>` and `/u/<username>/wrapped/month` load logged out.
- [ ] `/[username]/api/widget/<username>.svg` renders the README badge.
- [ ] Wrapped → Download PNG produces a 2160×3840 file.
- [ ] Public profile hidden when `is_public = false` (404 + `noindex` on `/u/<username>`, `/u/<username>/wrapped/month`, `/api/og/<username>.png`, and no entry in `/sitemap.xml`).

## 4. Automated checks before merging

```bash
npm run lint
npm run test        # unit tests (Node)
npm run build
npx playwright test # e2e/a11y (runs against the preview server)
```

## Notes

- Never expose the service-role key with a `VITE_` prefix; service-role work belongs in Edge Functions.
- The README widget is cached by GitHub's image proxy; bump `?v=N` in the README URL after changing it.
