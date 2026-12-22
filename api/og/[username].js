import { ImageResponse } from '@vercel/og'
import {
  initialsFor,
  isTrustedAvatarUrl,
  normalizeUsername,
  trimText,
} from '../../src/lib/seo.js'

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

async function fetchAvatarDataUrl(url) {
  if (!isTrustedAvatarUrl(url)) return null
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 2500)
  try {
    const res = await fetch(url, { signal: controller.signal, redirect: 'follow' })
    if (!res.ok) return null
    const contentType = res.headers.get('content-type') || ''
    if (!contentType.startsWith('image/')) return null
    const length = Number(res.headers.get('content-length') || 0)
    if (length > 2_000_000) return null
    const buf = await res.arrayBuffer()
    if (buf.byteLength === 0 || buf.byteLength > 2_000_000) return null
    const bytes = new Uint8Array(buf)
    let binary = ''
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i])
    const base64 = btoa(binary)
    return `data:${contentType.split(';')[0]};base64,${base64}`
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function baseFrame({ children, noindex = false }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          background: '#f6f5f1',
          color: '#141413',
          padding: '64px',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 70% 60% at 15% 20%, #fbe8e1, transparent 70%), radial-gradient(ellipse 60% 55% at 80% 30%, #e6e9fb, transparent 70%), radial-gradient(ellipse 55% 60% at 50% 85%, #e2f2e9, transparent 70%)',
          }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
            border: '1px solid rgba(20,20,19,0.10)',
            borderRadius: '36px',
            background: 'rgba(255,255,255,0.72)',
            padding: '52px 56px',
            position: 'relative',
          }}
        >
          {children}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: noindex
        ? { 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300', 'x-robots-tag': 'noindex, nofollow' }
        : { 'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' },
      status: noindex ? 404 : 200,
    },
  )
}

export default async function handler(request, context) {
  const fromPath = request.url.match(/\/api\/og\/([^/]+?)(?:\.png)?(?:[?#].*)?$/)?.[1]
  const raw = decodeURIComponent(context?.params?.username || fromPath || '')
  const username = normalizeUsername(raw)

  if (!username) {
    return baseFrame({
      noindex: true,
      children: (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-0.03em' }}>LevelGit</div>
            <div style={{ fontSize: 22, color: '#5f5e58' }}>levelgit.vercel.app</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ fontSize: 72, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.05 }}>Profile not available</div>
            <div style={{ fontSize: 30, color: '#5f5e58', lineHeight: 1.35, maxWidth: '820px' }}>
              This public profile could not be found.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ padding: '12px 20px', borderRadius: '999px', background: '#fbe8e1', color: '#b93a18', fontSize: 20 }}>Learn</div>
            <div style={{ padding: '12px 20px', borderRadius: '999px', background: '#e6e9fb', color: '#2f4be0', fontSize: 20 }}>Commit</div>
            <div style={{ padding: '12px 20px', borderRadius: '999px', background: '#e2f2e9', color: '#1f7a4d', fontSize: 20 }}>Level up</div>
          </div>
        </>
      ),
    })
  }

  const profile = await fetchPublicProfile(username).catch(() => null)

  if (!profile) {
    return baseFrame({
      noindex: true,
      children: (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-0.03em' }}>LevelGit</div>
            <div style={{ fontSize: 22, color: '#5f5e58' }}>levelgit.vercel.app</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ fontSize: 72, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.05 }}>Profile not available</div>
            <div style={{ fontSize: 30, color: '#5f5e58', lineHeight: 1.35, maxWidth: '820px' }}>
              This public profile could not be found.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', color: '#5f5e58', fontSize: 22 }}>Version control your growth.</div>
        </>
      ),
    })
  }

  const displayName = trimText(profile.display_name, 48) || `@${username}`
  const handle = `@${username}`
  const bio = trimText(profile.bio || profile.goal, 120) || 'Tracking learning commits on LevelGit.'
  const avatarUrl = isTrustedAvatarUrl(profile.avatar_url) ? profile.avatar_url : null
  const avatarData = avatarUrl ? await fetchAvatarDataUrl(avatarUrl) : null
  const initials = initialsFor(displayName)

  return baseFrame({
    noindex: false,
    children: (
      <>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-0.03em' }}>LevelGit</div>
          <div style={{ fontSize: 22, color: '#5f5e58' }}>levelgit.vercel.app/u/{username}</div>
        </div>

        <div style={{ display: 'flex', gap: '36px', alignItems: 'center' }}>
          {avatarData ? (
            <img
              src={avatarData}
              width="148"
              height="148"
              alt=""
              style={{ width: '148px', height: '148px', borderRadius: '999px', objectFit: 'cover', border: '4px solid #ffffff' }}
            />
          ) : (
            <div
              style={{
                width: '148px',
                height: '148px',
                borderRadius: '999px',
                background: '#e6e9fb',
                color: '#2f4be0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 48,
                fontWeight: 600,
                border: '4px solid #ffffff',
              }}
            >
              {initials}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '760px' }}>
            <div style={{ fontSize: 68, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.05 }}>{displayName}</div>
            <div style={{ fontSize: 30, color: '#5f5e58', fontFamily: 'monospace' }}>{handle}</div>
            <div style={{ fontSize: 30, color: '#5f5e58', lineHeight: 1.35 }}>{bio}</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ padding: '12px 20px', borderRadius: '999px', background: '#e2f2e9', color: '#1f7a4d', fontSize: 20 }}>Public profile</div>
            <div style={{ padding: '12px 20px', borderRadius: '999px', background: '#fbe8e1', color: '#b93a18', fontSize: 20 }}>Learning commits</div>
          </div>
          <div style={{ fontSize: 22, color: '#5f5e58' }}>Version control your growth.</div>
        </div>
      </>
    ),
  })
}
