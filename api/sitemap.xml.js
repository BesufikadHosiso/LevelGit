import { SITE_URL, escapeHtml, normalizeUsername } from '../src/lib/seo.js'
import { siteUrlForRequest } from '../src/lib/profileSeo.js'

export const config = { runtime: 'edge' }

const FALLBACK_SUPABASE_URL = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_ORBwQee-1uZawHoIyxp9GA_MQ33R2bj'
const MAX_PROFILES_PER_PAGE = 5000
const MAX_PAGES = 20
const CACHE_SOON = 'public, max-age=0, s-maxage=300, stale-while-revalidate=600'
const RETRY_AFTER_SECONDS = '60'

function getSupabaseConfig() {
  const e = globalThis.process?.env ?? {}
  return {
    supabaseUrl: e.SUPABASE_URL || e.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL,
    anonKey: e.SUPABASE_ANON_KEY || e.SUPABASE_PUBLISHABLE_KEY || e.VITE_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY,
  }
}

async function fetchPublicProfiles(offset = 0) {
  const { supabaseUrl, anonKey } = getSupabaseConfig()
  if (!supabaseUrl || !anonKey) throw new Error('Supabase is not configured')
  const url = new URL('/rest/v1/profiles', supabaseUrl)
  url.searchParams.set('is_public', 'eq.true')
  url.searchParams.set('select', 'username,updated_at')
  url.searchParams.set('order', 'updated_at.desc,username.asc')
  url.searchParams.set('limit', String(MAX_PROFILES_PER_PAGE + 1))
  if (offset) url.searchParams.set('offset', String(offset))
  const response = await fetch(url.toString(), {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      Prefer: 'count=exact',
    },
  })
  if (!response.ok) throw new Error(`Supabase profiles request failed (${response.status})`)
  const total = Number((response.headers.get('content-range') || '').split('/')[1])
  const rows = await response.json()
  return { rows: rows || [], total: Number.isFinite(total) ? total : null }
}

function lastmodFor(row, today) {
  const date = row?.updated_at ? String(row.updated_at).slice(0, 10) : ''
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today ? date : null
}

function urlEntry(loc, { lastmod, changefreq, priority }) {
  return `  <url>
    <loc>${escapeHtml(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}${changefreq ? `\n    <changefreq>${changefreq}</changefreq>` : ''}${priority ? `\n    <priority>${priority}</priority>` : ''}
  </url>`
}

function urlset(siteUrl, rows, today, { includeHomepage = true } = {}) {
  const entries = []
  if (includeHomepage) {
    entries.push(urlEntry(`${siteUrl}/`, { lastmod: today, changefreq: 'weekly', priority: '1.0' }))
  }
  const seen = new Set()
  for (const row of rows) {
    const username = normalizeUsername(row.username)
    if (!username || seen.has(username)) continue
    seen.add(username)
    entries.push(
      urlEntry(`${siteUrl}/u/${username}`, {
        lastmod: lastmodFor(row, today),
        changefreq: 'weekly',
        priority: '0.7',
      }),
    )
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`
}

function sitemapIndex(siteUrl, pages) {
  const entries = Array.from({ length: pages }, (_, index) =>
    `  <sitemap>\n    <loc>${escapeHtml(`${siteUrl}/sitemap.xml?page=${index + 1}`)}</loc>\n  </sitemap>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</sitemapindex>
`
}

function xmlResponse(xml) {
  return new Response(xml, {
    status: 200,
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': CACHE_SOON,
    },
  })
}

function notFoundResponse() {
  return new Response('Not found', {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  })
}

function unavailableResponse() {
  return new Response('Service unavailable', {
    status: 503,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'retry-after': RETRY_AFTER_SECONDS,
    },
  })
}

export default async function handler(request = new Request(`https://${SITE_URL.replace('https://', '')}/sitemap.xml`)) {
  const url = new URL(request.url)
  const pageParam = url.searchParams.get('page')
  let page = null
  if (pageParam !== null) {
    if (!/^[1-9]\d*$/.test(pageParam)) return notFoundResponse()
    page = Number(pageParam)
    if (page > MAX_PAGES) return notFoundResponse()
  }

  const siteUrl = siteUrlForRequest(request)
  const today = new Date().toISOString().slice(0, 10)

  try {
    const first = await fetchPublicProfiles(0)
    if (page && page > 1 && first.rows.length <= MAX_PROFILES_PER_PAGE) return notFoundResponse()

    if (!page && first.rows.length <= MAX_PROFILES_PER_PAGE) {
      return xmlResponse(urlset(siteUrl, first.rows, today))
    }

    let totalPages = first.total ? Math.ceil(first.total / MAX_PROFILES_PER_PAGE) : null
    if (!totalPages || totalPages < 2) {
      totalPages = 2
      while (totalPages < MAX_PAGES) {
        const probe = await fetchPublicProfiles(totalPages * MAX_PROFILES_PER_PAGE)
        if (probe.rows.length <= MAX_PROFILES_PER_PAGE) {
          totalPages += 1
          break
        }
        totalPages += 1
      }
    }
    totalPages = Math.min(Math.max(totalPages, 2), MAX_PAGES)

    if (!page) return xmlResponse(sitemapIndex(siteUrl, totalPages))
    if (page > totalPages) return notFoundResponse()

    const slice = page === 1 ? first : await fetchPublicProfiles((page - 1) * MAX_PROFILES_PER_PAGE)
    return xmlResponse(
      urlset(siteUrl, slice.rows.slice(0, MAX_PROFILES_PER_PAGE), today, {
        includeHomepage: page === 1,
      }),
    )
  } catch (error) {
    console.error('Public sitemap query failed:', error)
    return unavailableResponse()
  }
}
