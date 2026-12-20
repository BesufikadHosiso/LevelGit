# Supabase Edge Functions

## `sync-github`

Imports a user's public GitHub activity (last 90 days) into `public.github_daily_activity`.

- Verifies the caller's Supabase JWT.
- Rate limits to one sync per user per 15 minutes (via `profiles.github_synced_at`).
- Requires `profiles.github_username` to be set.
- Optional `GITHUB_TOKEN` secret raises GitHub API rate limit from 60/h to 5000/h.
- Writes with the service role, so no client write policies exist on the table.

### Deploy (Supabase CLI)

```bash
npm install -g supabase          # or use: npx supabase
supabase login
supabase functions deploy sync-github --project-ref ovkwkyhffkxdpygqrrmb
# optional, recommended:
supabase secrets set GITHUB_TOKEN=ghp_your_token --project-ref ovkwkyhffkxdpygqrrmb
```

### Invoke from the client

```js
const { data, error } = await supabase.functions.invoke('sync-github', { method: 'POST' })
```

The function returns `{ synced: true, username, days, totalContributions, syncedAt }`,
or `{ synced: false, rateLimited: true, retryAfterSeconds, syncedAt }` when called too soon.

## `delete-account`

Permanently deletes the signed-in user, their profile, and all dependent rows.

- Verifies the caller's Supabase JWT.
- Removes objects under `avatars/<user id>/` before deleting the auth user.
- Uses the service role, because clients cannot delete `auth.users` directly.

### Deploy

```bash
supabase functions deploy delete-account --project-ref ovkwkyhffkxdpygqrrmb
```

### Invoke from the client

```js
const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' })
```
