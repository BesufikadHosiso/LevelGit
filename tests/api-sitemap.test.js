import test, { afterEach, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/sitemap.xml.js'

const LIMIT = 5001

function makeRows(count) {
  return Array.from({ length: count }, (_, index) => ({
    username: `user${String(index).padStart(4, '0')}`,
    updated_at: '2026-12-20T12:00:00Z',
  }))
}

let rows
let status
let error
let fetchCalls
let originalConsoleError

beforeEach(() => {
  originalConsoleError = console.error
  console.error = () => {}
  rows = []
  status = 200
  error = null
  fetchCalls = []
  globalThis.fetch = async (input) => {
    const url = new URL(String(input))
    fetchCalls.push(url)
    if (error) throw error
    if (status !== 200) return new Response('error', { status })
    const offset = Number(url.searchParams.get('offset') || 0)
    const slice = rows.slice(offset, offset + LIMIT)
    const start = rows.length ? offset : 0
    const end = rows.length ? offset + slice.length - 1 : 0
    return new Response(JSON.stringify(slice), {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'content-range': `profiles ${start}-${end}/${rows.length}`,
      },
    })
  }
})

afterEach(() => {
  console.error = originalConsoleError
  globalThis.fetch = fetch
})

async function getSitemap(path = '/sitemap.xml') {
  const response = await handler(new Request(`https://levelgit.vercel.app${path}`))
  return { response, body: await response.text() }
}

test('sitemap lists public profiles with honest lastmod and no private data', async () => {
  rows = [
    { username: 'Maya', updated_at: '2026-12-20T12:00:00Z' },
    { username: 'future', updated_at: '2099-01-01T00:00:00Z' },
    { username: 'nodate', updated_at: null },
    { username: 'bad name', updated_at: '2026-12-20T12:00:00Z' },
  ]
  const { response, body } = await getSitemap()

  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /application\/xml/)
  assert.equal((body.match(/<url>/g) || []).length, 4)
  assert.match(body, /<loc>https:\/\/levelgit\.vercel\.app\/<\/loc>/)
  assert.match(body, /<loc>https:\/\/levelgit\.vercel\.app\/u\/maya<\/loc>\s*<lastmod>2026-12-20<\/lastmod>/)
  assert.match(body, /<loc>https:\/\/levelgit\.vercel\.app\/u\/future<\/loc>\s*<changefreq>/)
  assert.match(body, /<loc>https:\/\/levelgit\.vercel\.app\/u\/nodate<\/loc>\s*<changefreq>/)
  assert.doesNotMatch(body, /2099-01-01|bad%20name/)
  assert.match(fetchCalls[0].searchParams.get('is_public'), /eq\.true/)
  assert.equal(fetchCalls[0].searchParams.get('limit'), '5001')
})

test('database failure returns 503 with Retry-After instead of an empty sitemap', async () => {
  for (const failure of [{ status: 503 }, { error: new Error('network down') }]) {
    status = failure.status ?? 200
    error = failure.error ?? null
    const { response, body } = await getSitemap()
    assert.equal(response.status, 503)
    assert.equal(response.headers.get('retry-after'), '60')
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.doesNotMatch(body, /<urlset/)
  }
})

test('exactly 5000 public profiles stay in one urlset', async () => {
  rows = makeRows(5000)
  const { response, body } = await getSitemap()

  assert.equal(response.status, 200)
  assert.match(body, /<urlset /)
  assert.equal((body.match(/<url>/g) || []).length, 5001)
  assert.doesNotMatch(body, /<sitemapindex/)
})

test('more than 5000 profiles produce a sitemap index with paged urlsets', async () => {
  rows = makeRows(5001)
  const index = await getSitemap()

  assert.equal(index.response.status, 200)
  assert.match(index.body, /<sitemapindex /)
  assert.equal((index.body.match(/<sitemap>/g) || []).length, 2)
  assert.match(index.body, /\/sitemap\.xml\?page=1/)
  assert.match(index.body, /\/sitemap\.xml\?page=2/)

  const page1 = await getSitemap('/sitemap.xml?page=1')
  assert.equal(page1.response.status, 200)
  assert.equal((page1.body.match(/<url>/g) || []).length, 5001)
  assert.match(page1.body, /<loc>https:\/\/levelgit\.vercel\.app\/<\/loc>/)

  const page2 = await getSitemap('/sitemap.xml?page=2')
  assert.equal(page2.response.status, 200)
  assert.equal((page2.body.match(/<url>/g) || []).length, 1)
  assert.match(page2.body, /\/u\/user5000/)
  assert.doesNotMatch(page2.body, /<loc>https:\/\/levelgit\.vercel\.app\/<\/loc>/)

  assert.equal((await getSitemap('/sitemap.xml?page=3')).response.status, 404)
  assert.equal((await getSitemap('/sitemap.xml?page=abc')).response.status, 404)
})
