import test, { afterEach, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/og/[username].js'

const PROFILE = {
  username: 'maya',
  display_name: 'Maya <Dev> & Co',
  bio: 'Building <b>safely> "today"',
  goal: 'Ship daily',
  avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4',
  is_public: true,
}

let profileResponse
let avatarContentType
let fetchCalls
let originalConsoleError
let renderCalls

const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0])

beforeEach(() => {
  originalConsoleError = console.error
  console.error = () => {}
  profileResponse = { status: 200, rows: [PROFILE] }
  avatarContentType = 'image/png'
  fetchCalls = []
  renderCalls = []
  globalThis.__renderOgImage = async (element, options) => {
    renderCalls.push({ element, options })
    return new Response(PNG, { status: options.status, headers: options.headers })
  }
  globalThis.fetch = async (input) => {
    const url = String(input)
    fetchCalls.push(url)
    if (url.includes('/rest/v1/profiles')) {
      if (profileResponse.error) throw profileResponse.error
      return new Response(JSON.stringify(profileResponse.rows), {
        status: profileResponse.status,
        headers: { 'content-type': 'application/json' },
      })
    }
    if (avatarContentType) {
      return new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: { 'content-type': avatarContentType },
      })
    }
    throw new Error(`Unexpected fetch: ${url}`)
  }
})

afterEach(() => {
  console.error = originalConsoleError
  delete globalThis.__renderOgImage
  globalThis.fetch = fetch
})

async function getOg(path = '/api/og/maya.png', context = { params: { username: 'maya' } }) {
  const response = await handler(new Request(`https://levelgit.vercel.app${path}`), context)
  const body = new Uint8Array(await response.arrayBuffer())
  return { response, body }
}

test('public profile preview is 200 PNG and short-cached', async () => {
  const { response, body } = await getOg()
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'image/png')
  assert.match(response.headers.get('cache-control'), /s-maxage=60, stale-while-revalidate=120/)
  assert.equal(response.headers.get('x-robots-tag'), null)
  assert.deepEqual(Array.from(body.slice(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10])
  assert.equal(renderCalls.length, 1)
  assert.equal(renderCalls[0].options.width, 1200)
  assert.equal(renderCalls[0].options.height, 630)
})

test('private, missing and invalid profiles stay 404 PNG with noindex', async () => {
  profileResponse.rows = [{ ...PROFILE, is_public: false, bio: 'secret' }]
  const priv = await getOg()
  assert.equal(priv.response.status, 404)
  assert.equal(priv.response.headers.get('content-type'), 'image/png')
  assert.equal(priv.response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.deepEqual(Array.from(priv.body.slice(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10])

  profileResponse.rows = []
  const missing = await getOg()
  assert.equal(missing.response.status, 404)
  assert.equal(missing.response.headers.get('x-robots-tag'), 'noindex, nofollow')

  const invalid = await getOg('/api/og/ab.png', { params: { username: 'ab' } })
  assert.equal(invalid.response.status, 404)
  assert.equal(invalid.response.headers.get('x-robots-tag'), 'noindex, nofollow')
})

test('database failure returns 503 PNG with Retry-After and no noindex', async () => {
  for (const failure of [{ status: 503, rows: [] }, { error: new Error('network down') }]) {
    profileResponse = failure
    const { response, body } = await getOg()
    assert.equal(response.status, 503)
    assert.equal(response.headers.get('content-type'), 'image/png')
    assert.equal(response.headers.get('retry-after'), '60')
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(response.headers.get('x-robots-tag'), null)
    assert.deepEqual(Array.from(body.slice(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10])
  }
})
