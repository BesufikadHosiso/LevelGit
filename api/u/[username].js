import { buildProfileMeta, injectMeta, siteUrlForRequest } from '../../src/lib/profileSeo.js'
import { isTrustedAvatarUrl, normalizeUsername } from '../../src/lib/seo.js'

export const config = { runtime: 'edge' }

const FALLBACK_SUPABASE_URL = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_ORBwQee-1uZawHoIyxp9GA_MQ33R2bj'

function getSupabaseConfig() {
  const e = globalThis.process?.env ?? {}
  return {
    supabaseUrl: e.SUPABASE_URL || e.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL,
    anonKey:
      e.SUPABASE_ANON_KEY ||
      e.SUPABASE_PUBLISHABLE_KEY ||
      e.VITE_SUPABASE_ANON_KEY ||
      FALLBACK_SUPABASE_ANON_KEY,
  }
}

function safeDecode(value) {
  try {
    return decodeURIComponent(String(value || ''))
  } catch {
    return ''
  }
}

async function fetchPublicProfile(username) {
  const { supabaseUrl, anonKey } = getSupabaseConfig()
  if (!supabaseUrl || !anonKey) return null
  const url = new URL('/rest/v1/profiles', supabaseUrl)
  url.searchParams.set('username', `eq.${username}`)
  url.searchParams.set('is_public', 'eq.true')
  url.searchParams.set('select', 'username,display_name,bio,goal,avatar_url,is_public')
  url.searchParams.set('limit', '1')
  const response = await fetch(url.toString(), {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  })
  if (!response.ok) return null
  const rows = await response.json()
  return rows?.[0] ?? null
}

export default async function handler(request, context) {
  const fromPath = request.url.match(/\/u\/([^/?#]+)/)?.[1]
  const raw = safeDecode(context?.params?.username || fromPath || '')
  const username = normalizeUsername(raw)
  const base = new URL(request.url)
  const indexUrl = new URL('/index.html', base.origin)

  let html
  try {
    const indexRes = await fetch(indexUrl.toString(), { headers: { accept: 'text/html' } })
    html = await indexRes.text()
  } catch {
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  }

  let profile = null
  if (username) profile = await fetchPublicProfile(username).catch(() => null)
  if (profile && !isTrustedAvatarUrl(profile.avatar_url)) profile = { ...profile, avatar_url: '' }

  const meta = buildProfileMeta(
    profile ? { ...profile, username } : { username: username || raw, is_public: false },
    { siteUrl: siteUrlForRequest(request) },
  )
  const out = injectMeta(html, meta)

  return new Response(out, {
    status: meta.status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control':
        meta.status === 200
          ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=600'
          : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
      'x-robots-tag': meta.noindex ? 'noindex, nofollow' : 'index, follow',
    },
  })
}
