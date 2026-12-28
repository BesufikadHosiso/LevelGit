import test, { afterEach, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/u/[username].js'

const HTML = `<!doctype html><html><head>
<title>LevelGit — Version control your growth</title>
<meta name="description" content="old" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="https://levelgit.vercel.app/" />
<meta property="og:title" content="old" />
<meta property="og:description" content="old" />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://levelgit.vercel.app/" />
<meta property="og:image" content="https://levelgit.vercel.app/og/og-home-v3.png" />
<meta property="og:image:secure_url" content="https://levelgit.vercel.app/og/og-home-v3.png" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="LevelGit — version control your growth" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="https://levelgit.vercel.app/og/og-home-v3.png" />
<meta name="twitter:image:alt" content="LevelGit — version control your growth" />
</head><body><div id="root"></div></body></html>`

const PROFILE = {
  username: 'maya',
  display_name: 'Maya Okafor',
  bio: 'Building in public',
  goal: 'Ship every day',
  avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4',
  is_public: true,
}

let fetchCalls
let profileResponse
let indexStatus
let envCopy
let originalConsoleError

function metaTag(html, pattern) {
  return html.match(pattern)?.[0] ?? ''
}

beforeEach(() => {
  originalConsoleError = console.error
  console.error = () => {}
  envCopy = {}
  for (const key of ['VERCEL_ENV', 'VERCEL_URL']) {
    if (globalThis.process.env[key] !== undefined) {
      envCopy[key] = globalThis.process.env[key]
    }
  }
  delete globalThis.process.env.VERCEL_ENV
  delete globalThis.process.env.VERCEL_URL

  fetchCalls = []
  profileResponse = { status: 200, rows: [PROFILE] }
  indexStatus = 200
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    fetchCalls.push({ url, init })
    if (url.endsWith('/index.html')) {
      return new Response(HTML, {
        status: indexStatus,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      })
    }
    if (url.includes('/rest/v1/profiles')) {
      if (profileResponse.error) throw profileResponse.error
      return new Response(JSON.stringify(profileResponse.rows), {
        status: profileResponse.status,
        headers: { 'content-type': 'application/json' },
      })
    }
    throw new Error(`Unexpected fetch: ${url}`)
  }
})

afterEach(() => {
  console.error = originalConsoleError
  globalThis.fetch = fetch
  delete globalThis.process.env.VERCEL_ENV
  delete globalThis.process.env.VERCEL_URL
  for (const [key, value] of Object.entries(envCopy)) globalThis.process.env[key] = value
})

async function requestProfile(path, context = { params: {} }) {
  const request = new Request(`https://levelgit.vercel.app${path}`)
  const response = await handler(request, context)
  return { response, html: await response.text() }
}

test('public profile returns 200 with searchable name, canonical URL and JSON-LD', async () => {
  const { response, html } = await requestProfile('/u/maya', { params: { username: 'maya' } })

  assert.equal(response.status, 200)
  assert.match(metaTag(html, /<title>[^<]*<\/title>/), /Maya Okafor \(@maya\) · LevelGit/)
  assert.match(metaTag(html, /<meta name="description"[^>]*>/), /Building in public/)
  assert.match(metaTag(html, /<link rel="canonical"[^>]*>/), /href="https:\/\/levelgit\.vercel\.app\/u\/maya"/)
  assert.match(metaTag(html, /<meta property="og:image"[^>]*>/), /\/api\/og\/maya\.png\?v=3/)
  assert.match(metaTag(html, /<meta property="og:image:width"[^>]*>/), /1200/)
  assert.match(metaTag(html, /<meta property="og:image:height"[^>]*>/), /630/)
  assert.match(metaTag(html, /<meta name="twitter:image:alt"[^>]*>/), /Maya Okafor/)
  assert.match(metaTag(html, /<meta name="robots"[^>]*>/), /index, follow/)
  assert.match(html, /"@type":"ProfilePage"/)
  assert.equal(response.headers.get('x-robots-tag'), 'index, follow')
  assert.match(fetchCalls.find((c) => c.url.includes('/rest/v1/profiles')).url, /username=eq\.maya/)
})

test('upper-case and trailing-slash usernames canonicalize to the lowercase handle', async () => {
  const upper = await requestProfile('/u/Maya', { params: { username: 'Maya' } })
  assert.equal(upper.response.status, 200)
  assert.match(metaTag(upper.html, /<link rel="canonical"[^>]*>/), /\/u\/maya"/)
  assert.match(fetchCalls.find((c) => c.url.includes('/rest/v1/profiles')).url, /username=eq\.maya/)

  const slash = await requestProfile('/u/maya/', {})
  assert.equal(slash.response.status, 200)
  assert.match(metaTag(slash.html, /<link rel="canonical"[^>]*>/), /\/u\/maya"/)
})

test('private and missing profiles return 404 noindex without personal data', async () => {
  profileResponse.rows = [{ ...PROFILE, is_public: false, bio: 'secret bio' }]
  const priv = await requestProfile('/u/maya', { params: { username: 'maya' } })
  assert.equal(priv.response.status, 404)
  assert.equal(priv.response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.match(metaTag(priv.html, /<meta name="robots"[^>]*>/), /noindex, nofollow/)
  assert.doesNotMatch(priv.html, /Maya Okafor|secret bio|ProfilePage/)

  profileResponse.rows = []
  const missing = await requestProfile('/u/maya', { params: { username: 'maya' } })
  assert.equal(missing.response.status, 404)
  assert.equal(missing.response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.doesNotMatch(missing.html, /Maya Okafor|ProfilePage/)
})

test('invalid or malformed usernames return 404 noindex without querying Supabase', async () => {
  for (const raw of ['ab', '<script>', '%E0%A4%A']) {
    const { response, html } = await requestProfile(`/u/${raw}`, { params: { username: raw } })
    assert.equal(response.status, 404, raw)
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow', raw)
    assert.match(metaTag(html, /<meta name="robots"[^>]*>/), /noindex, nofollow/, raw)
    assert.doesNotMatch(html, /<script>alert|ProfilePage/, raw)
  }
  assert.equal(fetchCalls.filter((c) => c.url.includes('/rest/v1/profiles')).length, 0)
})

test('hostile text in name and bio is escaped in HTML and JSON-LD', async () => {
  profileResponse.rows = [
    {
      ...PROFILE,
      display_name: 'Maya $& </script><img src=x onerror=alert(1)>',
      bio: `Bio $' $\` "quoted" <b>bold</b>`,
      avatar_url: 'javascript:alert(1)',
    },
  ]
  const { response, html } = await requestProfile('/u/maya', { params: { username: 'maya' } })

  assert.equal(response.status, 200)
  assert.match(metaTag(html, /<title>[^<]*<\/title>/), /Maya \$&amp; &lt;\/script&gt;&lt;img/)
  assert.doesNotMatch(html, /<title>Old<\/title>|<img src=x|javascript:alert/)
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  assert.equal(scripts.length, 1)
  const jsonLd = JSON.parse(scripts[0][1])
  assert.equal(jsonLd.mainEntity.name, 'Maya $& </script><img src=x onerror=alert(1)>')
  assert.equal(jsonLd.mainEntity.image, undefined)
})

test('preview deployments emit their own canonical origin', async () => {
  globalThis.process.env.VERCEL_ENV = 'preview'
  globalThis.process.env.VERCEL_URL = 'levelgit-git-fix.vercel.app'
  const request = new Request('https://levelgit-git-fix.vercel.app/u/maya')
  const response = await handler(request, { params: { username: 'maya' } })
  const html = await response.text()

  assert.equal(response.status, 200)
  assert.match(metaTag(html, /<link rel="canonical"[^>]*>/), /href="https:\/\/levelgit-git-fix\.vercel\.app\/u\/maya"/)
})

test('successful and 404 responses use the short cache window', async () => {
  const ok = await requestProfile('/u/maya', { params: { username: 'maya' } })
  assert.equal(ok.response.status, 200)
  assert.equal(ok.response.headers.get('cache-control'), 'public, max-age=0, s-maxage=60, stale-while-revalidate=120')

  profileResponse.rows = []
  const missing = await requestProfile('/u/maya', { params: { username: 'maya' } })
  assert.equal(missing.response.status, 404)
  assert.equal(missing.response.headers.get('cache-control'), 'public, max-age=0, s-maxage=60, stale-while-revalidate=120')
})

test('database failure returns 503 with Retry-After and no noindex', async () => {
  for (const failure of [{ status: 503, rows: [] }, { error: new Error('network down') }]) {
    profileResponse = failure
    const { response, html } = await requestProfile('/u/maya', { params: { username: 'maya' } })

    assert.equal(response.status, 503)
    assert.equal(response.headers.get('retry-after'), '60')
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(response.headers.get('x-robots-tag'), null)
    assert.match(metaTag(html, /<meta name="robots"[^>]*>/), /index, follow/)
    assert.equal(metaTag(html, /<link rel="canonical"[^>]*>/), '')
    assert.doesNotMatch(html, /href="https:\/\/levelgit\.vercel\.app\/"|Profile not found|ProfilePage|Maya Okafor/)
  }
})

test('shell failure returns 503 without noindex', async () => {
  indexStatus = 503
  const { response, html } = await requestProfile('/u/maya', { params: { username: 'maya' } })

  assert.equal(response.status, 503)
  assert.equal(response.headers.get('retry-after'), '60')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(response.headers.get('x-robots-tag'), null)
  assert.equal(metaTag(html, /<link rel="canonical"[^>]*>/), '')
  assert.doesNotMatch(html, /noindex|Profile not found/)
})

test('public wrapped route is 200 noindex with wrapped canonical and preview', async () => {
  const { response, html } = await requestProfile('/u/Maya/wrapped/week', {
    params: { username: 'Maya' },
  })

  assert.equal(response.status, 200)
  assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.match(metaTag(html, /<title>[^<]*<\/title>/), /Maya Okafor \(@maya\) · weekly wrapped · LevelGit/)
  assert.match(metaTag(html, /<meta name="robots"[^>]*>/), /noindex, nofollow/)
  assert.match(metaTag(html, /<link rel="canonical"[^>]*>/), /href="https:\/\/levelgit\.vercel\.app\/u\/maya\/wrapped\/week"/)
  assert.match(metaTag(html, /<meta property="og:image"[^>]*>/), /\/og\/og-wrapped-v1\.png/)
  assert.match(metaTag(html, /<meta property="og:image:width"[^>]*>/), /1200/)
  assert.match(metaTag(html, /<meta property="og:image:height"[^>]*>/), /630/)
  assert.match(metaTag(html, /<meta name="twitter:image:alt"[^>]*>/), /LevelGit wrapped/)
  assert.equal(metaTag(html, /<meta property="og:type"[^>]*>/), '<meta property="og:type" content="website" />')
  assert.doesNotMatch(html, /ProfilePage/)
  assert.match(fetchCalls.find((c) => c.url.includes('/rest/v1/profiles')).url, /username=eq\.maya/)
})

test('rewritten ?wrapped= query produces the same wrapped metadata', async () => {
  for (const context of [{ params: { username: 'maya' } }, { params: {} }]) {
    const { response, html } = await requestProfile('/api/u/maya?wrapped=month', context)

    assert.equal(response.status, 200)
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow')
    assert.match(metaTag(html, /<link rel="canonical"[^>]*>/), /\/u\/maya\/wrapped\/month"/)
  }
})

test('private, missing and invalid wrapped routes return 404 noindex without personal data', async () => {
  profileResponse.rows = [{ ...PROFILE, is_public: false, bio: 'secret bio' }]
  const priv = await requestProfile('/u/maya/wrapped/month', { params: { username: 'maya' } })
  assert.equal(priv.response.status, 404)
  assert.equal(priv.response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.match(metaTag(priv.html, /<meta name="robots"[^>]*>/), /noindex, nofollow/)
  assert.equal(metaTag(priv.html, /<link rel="canonical"[^>]*>/), '')
  assert.equal(metaTag(priv.html, /<meta property="og:url"[^>]*>/), '')
  assert.doesNotMatch(priv.html, /Maya Okafor|secret bio|ProfilePage/)

  profileResponse.rows = []
  const missing = await requestProfile('/u/maya/wrapped/month', { params: { username: 'maya' } })
  assert.equal(missing.response.status, 404)
  assert.equal(missing.response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.equal(metaTag(missing.html, /<link rel="canonical"[^>]*>/), '')

  const invalidPeriod = await requestProfile('/u/maya/wrapped/year', { params: { username: 'maya' } })
  assert.equal(invalidPeriod.response.status, 404)
  assert.equal(invalidPeriod.response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.equal(metaTag(invalidPeriod.html, /<link rel="canonical"[^>]*>/), '')
  assert.equal(fetchCalls.filter((c) => c.url.includes('/rest/v1/profiles')).length, 2)

  const invalidUser = await requestProfile('/u/ab/wrapped/month', { params: { username: 'ab' } })
  assert.equal(invalidUser.response.status, 404)
  assert.equal(invalidUser.response.headers.get('x-robots-tag'), 'noindex, nofollow')
})

test('wrapped database failure returns 503 with noindex and Retry-After', async () => {
  profileResponse = { status: 503, rows: [] }
  const { response, html } = await requestProfile('/u/maya/wrapped/month', {
    params: { username: 'maya' },
  })

  assert.equal(response.status, 503)
  assert.equal(response.headers.get('retry-after'), '60')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.equal(metaTag(html, /<link rel="canonical"[^>]*>/), '')
  assert.doesNotMatch(html, /Maya Okafor|Profile not found/)
})
