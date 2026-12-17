// Supabase Edge Function: sync-github
// Deploy: supabase functions deploy sync-github --project-ref ovkwkyhffkxdpygqrrmb
// Optional secret: supabase secrets set GITHUB_TOKEN=ghp_... --project-ref ovkwkyhffkxdpygqrrmb
//
// Verifies the caller's JWT, rate-limits to one sync per 15 minutes, pulls the
// user's public GitHub events, aggregates a 90-day contribution calendar, and
// upserts it into public.github_daily_activity (service role bypasses RLS).

import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const RATE_LIMIT_MS = 15 * 60 * 1000
const DAYS = 90
const CONTRIBUTION_EVENT_TYPES = new Set([
  'PullRequestEvent',
  'IssuesEvent',
  'PullRequestReviewEvent',
  'CreateEvent',
  'ReleaseEvent',
])

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const authHeader = req.headers.get('Authorization') || ''
  if (!authHeader.startsWith('Bearer ')) return json({ error: 'Missing authorization' }, 401)
  const token = authHeader.slice('Bearer '.length)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) return json({ error: 'Server is not configured' }, 500)

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: userData, error: userError } = await admin.auth.getUser(token)
  if (userError || !userData?.user) return json({ error: 'Invalid session' }, 401)
  const userId = userData.user.id

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('github_username, github_synced_at')
    .eq('id', userId)
    .single()
  if (profileError || !profile) return json({ error: 'Profile not found' }, 404)

  const username = (profile.github_username || '').trim()
  if (!username) return json({ error: 'Add a GitHub username in settings first.' }, 400)

  const now = new Date()
  if (profile.github_synced_at) {
    const elapsed = now.getTime() - new Date(profile.github_synced_at).getTime()
    if (elapsed < RATE_LIMIT_MS) {
      return json({
        synced: false,
        rateLimited: true,
        retryAfterSeconds: Math.ceil((RATE_LIMIT_MS - elapsed) / 1000),
        syncedAt: profile.github_synced_at,
      })
    }
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'LevelGit',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  const ghToken = Deno.env.get('GITHUB_TOKEN')
  if (ghToken) headers.Authorization = `Bearer ${ghToken}`

  const encoded = encodeURIComponent(username)
  const userRes = await fetch(`https://api.github.com/users/${encoded}`, { headers })
  if (userRes.status === 404) return json({ error: `GitHub user @${username} was not found.` }, 404)
  if (!userRes.ok) return json({ error: `GitHub API error (${userRes.status})` }, 502)

  const eventsRes = await fetch(
    `https://api.github.com/users/${encoded}/events/public?per_page=100`,
    { headers },
  )
  if (!eventsRes.ok) return json({ error: `GitHub events API error (${eventsRes.status})` }, 502)

  type GithubEvent = {
    type: string
    created_at: string
    payload?: { commits?: unknown[]; size?: number }
  }
  const events = (await eventsRes.json()) as GithubEvent[]

  const counts = new Map<string, number>()
  for (const event of events) {
    if (!event?.created_at) continue
    const date = event.created_at.slice(0, 10)
    let weight = 0
    if (event.type === 'PushEvent') {
      weight = Math.max(1, event.payload?.commits?.length ?? event.payload?.size ?? 1)
    } else if (CONTRIBUTION_EVENT_TYPES.has(event.type)) {
      weight = 1
    } else {
      continue
    }
    counts.set(date, (counts.get(date) || 0) + weight)
  }

  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const rows = []
  for (let offset = DAYS - 1; offset >= 0; offset -= 1) {
    const day = new Date(todayUtc)
    day.setUTCDate(todayUtc.getUTCDate() - offset)
    const key = day.toISOString().slice(0, 10)
    rows.push({
      user_id: userId,
      date: key,
      contribution_count: Math.min(counts.get(key) || 0, 99),
      synced_at: now.toISOString(),
    })
  }

  const { error: upsertError } = await admin
    .from('github_daily_activity')
    .upsert(rows, { onConflict: 'user_id,date' })
  if (upsertError) {
    console.error('Failed to upsert GitHub activity:', upsertError)
    return json({ error: 'Failed to store GitHub activity.' }, 500)
  }

  const { error: updateError } = await admin
    .from('profiles')
    .update({ github_synced_at: now.toISOString() })
    .eq('id', userId)
  if (updateError) {
    console.error('Failed to update sync timestamp:', updateError)
    return json({ error: 'Activity stored but sync timestamp could not be saved.' }, 500)
  }

  return json({
    synced: true,
    username,
    days: rows.length,
    totalContributions: rows.reduce((total, row) => total + row.contribution_count, 0),
    syncedAt: now.toISOString(),
  })
})
