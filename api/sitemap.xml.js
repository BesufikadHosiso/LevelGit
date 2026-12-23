const SITE_URL = 'https://levelgit.vercel.app'
const USERNAME_RE = /^[a-z0-9_]{3,24}$/

function normalizeUsername(value) {
  const username = String(value || '').trim().toLowerCase()
  return USERNAME_RE.test(username) ? username : ''
}

export const config = { runtime: 'edge' }

const FALLBACK_SUPABASE_URL = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_ORBwQee-1uZawHoIyxp9GA_MQ33R2bj'

function env() {
  return globalThis.process?.env ?? {}
}

function getSupabaseConfig() {
  const e = env()
  return {
    supabaseUrl: e.SUPABASE_URL || e.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL,
    anonKey: e.SUPABASE_ANON_KEY || e.SUPABASE_PUBLISHABLE_KEY || e.VITE_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY,
  }
}

async function fetchPublicUsernames() {
  const { supabaseUrl, anonKey } = getSupabaseConfig()
  if (!supabaseUrl || !anonKey) return []
  const url = new URL('/rest/v1/profiles', supabaseUrl)
  url.searchParams.set('is_public', 'eq.true')
  url.searchParams.set('select', 'username,updated_at')
  url.searchParams.set('order', 'updated_at.desc')
  url.searchParams.set('limit', '5000')
  const response = await fetch(url.toString(), {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  })
  if (!response.ok) return []
  const rows = await response.json()
  return (rows || [])
    .map((row) => ({
      username: normalizeUsername(row.username),
      lastmod: row.updated_at ? String(row.updated_at).slice(0, 10) : null,
    }))
    .filter((row) => row.username)
}

function urlEntry(loc, { lastmod, changefreq, priority }) {
  return `  <url>
    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}${changefreq ? `\n    <changefreq>${changefreq}</changefreq>` : ''}${priority ? `\n    <priority>${priority}</priority>` : ''}
  </url>`
}

export default async function handler() {
  const profiles = await fetchPublicUsernames()
  const today = new Date().toISOString().slice(0, 10)
  const entries = [
    urlEntry(`${SITE_URL}/`, { lastmod: today, changefreq: 'weekly', priority: '1.0' }),
    ...profiles.map((profile) =>
      urlEntry(`${SITE_URL}/u/${encodeURIComponent(profile.username)}`, {
        lastmod: profile.lastmod || today,
        changefreq: 'weekly',
        priority: '0.7',
      }),
    ),
  ]
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`
  return new Response(xml, {
    status: 200,
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
