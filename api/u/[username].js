const SITE_URL = 'https://levelgit.vercel.app'
const USERNAME_RE = /^[a-z0-9_]{3,24}$/

function normalizeUsername(value) {
  const username = String(value || '').trim().toLowerCase()
  return USERNAME_RE.test(username) ? username : ''
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function trimText(value, max = 160) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return ''
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

function isTrustedAvatarUrl(value) {
  if (!value) return false
  try {
    const url = new URL(String(value))
    if (url.protocol !== 'https:') return false
    const host = url.hostname.toLowerCase()
    if (host === 'avatars.githubusercontent.com' || host === 'github.com' || host === 'user-images.githubusercontent.com') return true
    if (host.endsWith('.supabase.co') && url.pathname.startsWith('/storage/v1/object/public/')) return true
    return false
  } catch {
    return false
  }
}

function profileTitle(profile) {
  const name = trimText(profile?.display_name, 60) || `@${profile?.username || 'user'}`
  const handle = profile?.username ? `@${profile.username}` : '@user'
  return `${name} (${handle}) · LevelGit`
}

function profileDescription(profile) {
  const bio = trimText(profile?.bio, 160)
  if (bio) return bio
  const goal = trimText(profile?.goal, 160)
  if (goal) return goal
  const name = trimText(profile?.display_name, 40) || (profile?.username ? `@${profile.username}` : 'This developer')
  return `${name} is tracking learning commits on LevelGit.`
}

function buildProfileMeta(profile) {
  const username = normalizeUsername(profile?.username)
  if (!username || !profile?.is_public) {
    return {
      status: 404,
      title: 'Profile not found · LevelGit',
      description: 'This LevelGit profile is not available.',
      url: `${SITE_URL}/u/${encodeURIComponent(username || String(profile?.username || 'profile').toLowerCase())}`,
      image: `${SITE_URL}/og-levelgit-v2.png`,
      type: 'website',
      noindex: true,
      jsonLd: null,
    }
  }
  const safeProfile = { ...profile, username, avatar_url: isTrustedAvatarUrl(profile.avatar_url) ? profile.avatar_url : '' }
  const title = profileTitle(safeProfile)
  const description = profileDescription(safeProfile)
  const url = `${SITE_URL}/u/${encodeURIComponent(username)}`
  return {
    status: 200,
    title,
    description,
    url,
    image: `${SITE_URL}/api/og/${encodeURIComponent(username)}.png`,
    type: 'profile',
    noindex: false,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      mainEntity: {
        '@type': 'Person',
        name: safeProfile.display_name || `@${username}`,
        alternateName: `@${username}`,
        description,
        url,
        ...(safeProfile.avatar_url ? { image: safeProfile.avatar_url } : {}),
      },
    },
  }
}

function injectMeta(html, { title, description, url, image, type = 'website', noindex = false, jsonLd = null }) {
  let out = String(html)
  const upsert = (pattern, tag) => {
    out = pattern.test(out) ? out.replace(pattern, tag) : out.replace('</head>', `  ${tag}\n  </head>`)
  }
  out = out.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`)
  upsert(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${escapeHtml(description)}" />`)
  upsert(/<meta\s+name="robots"[^>]*>/i, `<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}" />`)
  upsert(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escapeHtml(url)}" />`)
  upsert(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeHtml(title)}" />`)
  upsert(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapeHtml(description)}" />`)
  upsert(/<meta\s+property="og:type"[^>]*>/i, `<meta property="og:type" content="${escapeHtml(type)}" />`)
  upsert(/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${escapeHtml(url)}" />`)
  upsert(/<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${escapeHtml(image)}" />`)
  upsert(/<meta\s+name="twitter:card"[^>]*>/i, `<meta name="twitter:card" content="summary_large_image" />`)
  upsert(/<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${escapeHtml(title)}" />`)
  upsert(/<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${escapeHtml(description)}" />`)
  upsert(/<meta\s+name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${escapeHtml(image)}" />`)
  out = out.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/i, '')
  if (jsonLd) {
    const safeJson = JSON.stringify(jsonLd).replace(/</g, '\\u003c')
    out = out.replace('</head>', `  <script type="application/ld+json">\n${safeJson}\n  </script>\n  </head>`)
  }
  return out
}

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
  const raw = decodeURIComponent(context?.params?.username || fromPath || '')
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
    { siteUrl: SITE_URL },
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
