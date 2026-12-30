import { expect } from '@playwright/test'

export const TEST_USER_ID = '11111111-1111-4111-8111-111111111111'
export const SUPABASE_ORIGIN = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const AUTH_STORAGE_KEY = 'sb-ovkwkyhffkxdpygqrrmb-auth-token'

export const SAMPLE_PROFILE = {
  id: TEST_USER_ID,
  username: 'demo',
  display_name: 'Demo Builder',
  avatar_url: null,
  bio: 'Building habits one commit at a time.',
  is_public: true,
  onboarded: true,
  total_xp: 240,
  level: 4,
  freezes: 2,
  best_run: 5,
  created_at: '2026-01-01T00:00:00Z',
}

export function buildAuthSession(now = Date.now()) {
  return {
    access_token: 'test-access-token',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(now / 1000) + 3600,
    refresh_token: 'test-refresh-token',
    user: {
      id: TEST_USER_ID,
      aud: 'authenticated',
      role: 'authenticated',
      email: 'demo@example.com',
      app_metadata: {},
      user_metadata: { display_name: 'Demo Builder' },
      created_at: '2026-01-01T00:00:00Z',
    },
  }
}

/** Installs a deterministic Supabase REST/auth mock so authenticated UI can be rendered offline. */
export async function installMockSupabase(page, { data = {}, onPost, onRpc } = {}) {
  const fixtures = {
    profiles: [SAMPLE_PROFILE],
    commits: [],
    focus_sessions: [],
    github_daily_activity: [],
    paths: [],
    path_steps: [],
    skills: [],
    user_skills: [],
    ...data,
  }

  await page.addInitScript(
    ({ authKey, session }) => {
      window.localStorage.setItem(authKey, JSON.stringify(session))
    },
    { authKey: AUTH_STORAGE_KEY, session: buildAuthSession() },
  )

  await page.route(`${SUPABASE_ORIGIN}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const pathname = url.pathname

    if (pathname.startsWith('/auth/v1/')) {
      if (pathname.endsWith('/user')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(buildAuthSession().user),
        })
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({}),
      })
    }

    if (pathname === '/rest/v1/rpc/is_username_available' && request.method() === 'POST') {
      const args = request.postDataJSON() ?? {}
      const available = onRpc ? await onRpc('is_username_available', args) : true
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(available),
      })
    }

    if (!pathname.startsWith('/rest/v1/')) {
      return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
    }

    const table = pathname.slice('/rest/v1/'.length)
    const rows = fixtures[table] ?? []

    const wantsObject = request.headers()['accept']?.includes('application/vnd.pgrst.object+json')

    if (request.method() === 'POST' || request.method() === 'PATCH') {
      onPost?.(table, request.postDataJSON() ?? {})
    }

    if (request.method() === 'POST') {
      const created = { id: `created-${Date.now()}`, ...(request.postDataJSON() ?? {}) }
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        headers: { 'content-range': '0-0/1' },
        body: JSON.stringify(wantsObject ? created : [created]),
      })
    }

    const maybeSingle = wantsObject
    const filtered = rows.filter((row) => {
      for (const [key, rawValue] of url.searchParams.entries()) {
        if (['select', 'order', 'limit', 'offset', 'columns', 'on_conflict'].includes(key)) continue
        const [operator, ...rest] = rawValue.split('.')
        const expected = rest.join('.') || rawValue
        const actual = row[key]
        if (operator === 'eq') {
          if (String(actual) !== String(expected)) return false
        } else if (operator === 'gte') {
          if (String(actual) < String(expected)) return false
        } else if (operator === 'lte') {
          if (String(actual) > String(expected)) return false
        } else if (operator === 'neq') {
          if (String(actual) === String(expected)) return false
        } else if (String(actual) !== String(rawValue)) {
          return false
        }
      }
      return true
    })

    const limit = Number(url.searchParams.get('limit')) || filtered.length
    const ordered = [...filtered].slice(0, limit)
    const body = maybeSingle ? (ordered[0] ?? null) : ordered
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: {
        'content-range': `0-${Math.max(0, ordered.length - 1)}/${ordered.length}`,
      },
      body: JSON.stringify(body),
    })
  })
}

export async function assertNoHorizontalOverflow(page, width, height = 900) {
  await page.setViewportSize({ width, height })
  await page.waitForTimeout(100)
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }))
  expect(
    metrics.scrollWidth - metrics.clientWidth,
    `horizontal overflow at ${width}px (scrollWidth=${metrics.scrollWidth}, clientWidth=${metrics.clientWidth})`,
  ).toBeLessThanOrEqual(0)
  expect(
    metrics.bodyScrollWidth - metrics.clientWidth,
    `body horizontal overflow at ${width}px`,
  ).toBeLessThanOrEqual(0)
}
