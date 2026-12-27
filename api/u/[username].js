import {
  buildProfileMeta,
  buildUnavailableMeta,
  buildWrappedMeta,
  injectMeta,
  siteUrlForRequest,
} from '../../src/lib/profileSeo.js'
import { isTrustedAvatarUrl, normalizeUsername } from '../../src/lib/seo.js'
import { isWrappedPeriod } from '../../src/lib/wrapped.js'

export const config = { runtime: 'edge' }

const FALLBACK_SUPABASE_URL = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_ORBwQee-1uZawHoIyxp9GA_MQ33R2bj'
const CACHE_SOON = 'public, max-age=0, s-maxage=60, stale-while-revalidate=120'
const RETRY_AFTER_SECONDS = '60'
const EMPTY_HTML = '<!doctype html><html><head></head><body></body></html>'

class UpstreamError extends Error {}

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
  if (!supabaseUrl || !anonKey) throw new UpstreamError('Supabase is not configured')
  const url = new URL('/rest/v1/profiles', supabaseUrl)
  url.searchParams.set('username', `eq.${username}`)
  url.searchParams.set('is_public', 'eq.true')
  url.searchParams.set('select', 'username,display_name,bio,goal,avatar_url,is_public')
  url.searchParams.set('limit', '1')
  const response = await fetch(url.toString(), {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  })
  if (!response.ok) throw new UpstreamError(`Supabase profiles request failed (${response.status})`)
  const rows = await response.json()
  return rows?.[0] ?? null
}

function unavailableResponse(html, siteUrl, noindex = false) {
  const out = injectMeta(html || EMPTY_HTML, buildUnavailableMeta({ siteUrl, noindex }))
  return new Response(out, {
    status: 503,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'retry-after': RETRY_AFTER_SECONDS,
      ...(noindex ? { 'x-robots-tag': 'noindex, nofollow' } : {}),
    },
  })
}

function metaResponse(html, meta) {
  return new Response(injectMeta(html, meta), {
    status: meta.status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': CACHE_SOON,
      ...(meta.noindex
        ? { 'x-robots-tag': 'noindex, nofollow' }
        : meta.status === 200
          ? { 'x-robots-tag': 'index, follow' }
          : {}),
    },
  })
}

export default async function handler(request, context) {
  const base = new URL(request.url)
  const fromPath = base.pathname.match(/(?:^|\/)u\/([^/]+)(?:\/wrapped\/([^/]+))?/)?.[1]
  const wrappedFromPath = base.pathname.match(/(?:^|\/)u\/[^/]+\/wrapped\/([^/]+)/)?.[1]
  const raw = safeDecode(context?.params?.username || fromPath || '')
  const username = normalizeUsername(raw)
  const indexUrl = new URL('/index.html', base.origin)
  const siteUrl = siteUrlForRequest(request)
  const wrappedPeriod = base.searchParams.get('wrapped') ?? wrappedFromPath ?? null
  const isWrapped = wrappedPeriod !== null
  const validWrappedPeriod = isWrappedPeriod(wrappedPeriod)

  let html
  try {
    const indexRes = await fetch(indexUrl.toString(), { headers: { accept: 'text/html' } })
    if (!indexRes.ok) throw new UpstreamError(`Index request failed (${indexRes.status})`)
    html = await indexRes.text()
  } catch (error) {
    console.error('Public profile shell request failed:', error)
    return unavailableResponse(null, siteUrl, isWrapped)
  }

  if (isWrapped) {
    let profile = null
    if (username && validWrappedPeriod) {
      try {
        profile = await fetchPublicProfile(username)
      } catch (error) {
        console.error('Public wrapped profile lookup failed:', error)
        return unavailableResponse(html, siteUrl, true)
      }
    }
    const meta = buildWrappedMeta(profile ? { ...profile, username } : null, {
      period: wrappedPeriod,
      siteUrl,
    })
    return metaResponse(html, meta)
  }

  let profile = null
  try {
    if (username) profile = await fetchPublicProfile(username)
  } catch (error) {
    console.error('Public profile lookup failed:', error)
    return unavailableResponse(html, siteUrl)
  }
  if (profile && !isTrustedAvatarUrl(profile.avatar_url)) profile = { ...profile, avatar_url: '' }

  const meta = buildProfileMeta(
    profile ? { ...profile, username } : { username: username || raw, is_public: false },
    { siteUrl },
  )
  return metaResponse(html, meta)
}
