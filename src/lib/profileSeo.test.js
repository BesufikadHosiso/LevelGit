import test from 'node:test'
import assert from 'node:assert/strict'
import { buildProfileMeta, buildWrappedMeta, injectMeta, siteUrlForRequest } from './profileSeo.js'

const HTML = `<!doctype html><html><head>
<title>Old</title>
<meta name="description" content="old" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="https://levelgit.vercel.app/" />
<meta property="og:title" content="old" />
<meta property="og:description" content="old" />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://levelgit.vercel.app/" />
<meta property="og:image" content="https://levelgit.vercel.app/old.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="old" />
<meta name="twitter:description" content="old" />
<meta name="twitter:image" content="https://levelgit.vercel.app/old.png" />
<script type="application/ld+json">{"@type":"WebApplication"}</script>
</head><body><div id="root"></div></body></html>`

test('buildProfileMeta exposes only safe public profile data', () => {
  const meta = buildProfileMeta({
    username: 'Maya',
    display_name: 'Maya <Okafor>',
    bio: 'Building in public <script>alert(1)</script>',
    avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4',
    is_public: true,
  })

  assert.equal(meta.status, 200)
  assert.equal(meta.noindex, false)
  assert.equal(meta.url, 'https://levelgit.vercel.app/u/maya')
  assert.equal(meta.image, 'https://levelgit.vercel.app/api/og/maya.png?v=3')
  assert.match(meta.title, /Maya <Okafor> \(@maya\) · LevelGit/)
  assert.match(meta.description, /Building in public/)
  assert.equal(meta.jsonLd['@type'], 'ProfilePage')
})

test('buildProfileMeta hides private or missing profiles', () => {
  const meta = buildProfileMeta({
    username: 'secret',
    display_name: 'Secret Person',
    bio: 'private bio',
    avatar_url: 'https://avatars.githubusercontent.com/u/2?v=4',
    is_public: false,
  })

  assert.equal(meta.status, 404)
  assert.equal(meta.noindex, true)
  assert.equal(meta.title, 'Profile not found · LevelGit')
  assert.doesNotMatch(meta.description, /Secret Person|private bio/)
  assert.equal(meta.image, 'https://levelgit.vercel.app/og/og-profile-v1.png')
  assert.equal(meta.imageAlt, 'LevelGit public profile')
  assert.equal(meta.imageWidth, '1200')
  assert.equal(meta.imageHeight, '630')
  assert.equal(meta.jsonLd, null)
})

test('injectMeta escapes user content and sets noindex for unavailable profiles', () => {
  const meta = buildProfileMeta({
    username: 'maya',
    display_name: 'Maya "Dev"',
    bio: `Hello <b>world</b> "quoted" 'single'`,
    avatar_url: 'https://evil.example.com/avatar.png',
    is_public: true,
  })
  const html = injectMeta(HTML, meta)

  assert.match(html, /<title>Maya &quot;Dev&quot; \(@maya\) · LevelGit<\/title>/)
  assert.match(html, /content="Hello &lt;b&gt;world&lt;\/b&gt; &quot;quoted&quot; &#39;single&#39;"/)
  assert.match(html, /<meta name="robots" content="index, follow" \/>/)
  assert.match(html, /<link rel="canonical" href="https:\/\/levelgit\.vercel\.app\/u\/maya" \/>/)
  assert.match(html, /"image":"https:\/\/levelgit\.vercel\.app\/api\/og\/maya\.png\?v=3"|og:image" content="https:\/\/levelgit\.vercel\.app\/api\/og\/maya\.png\?v=3"/)
  assert.doesNotMatch(html, /evil\.example\.com/)
  assert.doesNotMatch(html, /<script>alert/)
})

test('injectMeta marks missing profile as noindex generic', () => {
  const meta = buildProfileMeta({ username: 'missing', is_public: false })
  const html = injectMeta(HTML, meta)
  assert.match(html, /Profile not found · LevelGit/)
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/)
  assert.doesNotMatch(html, /missing bio|Secret/)
})

test('injectMeta keeps replacement-pattern characters in user text literal', () => {
  const meta = buildProfileMeta({
    username: 'Maya',
    display_name: 'A $& B $1 $$',
    bio: "Cost $' and $` plus <script>alert(1)</script>",
    is_public: true,
  })
  const html = injectMeta(HTML, meta)

  assert.match(html, /<title>A \$&amp; B \$1 \$\$ \(@maya\) · LevelGit<\/title>/)
  assert.match(html, /content="Cost \$&#39; and \$` plus &lt;script&gt;alert\(1\)&lt;\/script&gt;" \/>/)
  assert.doesNotMatch(html, /<title>Old<\/title>/)
  assert.doesNotMatch(html, /<script>alert/)
})

test('injectMeta escapes JSON-LD script terminators and keeps valid JSON', () => {
  const meta = buildProfileMeta({
    username: 'maya',
    display_name: 'Maya </script><script>alert(1)</script>',
    bio: `Line${String.fromCharCode(0x2028, 0x2029)} "quoted"`,
    is_public: true,
  })
  const html = injectMeta(HTML, meta)
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]

  assert.equal(scripts.length, 1)
  const jsonLd = JSON.parse(scripts[0][1])
  assert.equal(jsonLd.mainEntity.name, 'Maya </script><script>alert(1)</script>')
  assert.equal(jsonLd.mainEntity.description, 'Line "quoted"')
  assert.doesNotMatch(scripts[0][1], /<\/script>/)
})

test('buildWrappedMeta is noindex with a wrapped canonical and public preview', () => {
  const meta = buildWrappedMeta(
    { username: 'Maya', display_name: 'Maya <Dev>', bio: 'Building in public', is_public: true },
    { period: 'week' },
  )
  const html = injectMeta(HTML, meta)

  assert.equal(meta.status, 200)
  assert.equal(meta.noindex, true)
  assert.equal(meta.url, 'https://levelgit.vercel.app/u/maya/wrapped/week')
  assert.equal(meta.image, 'https://levelgit.vercel.app/og/og-wrapped-v1.png')
  assert.equal(meta.imageAlt, 'LevelGit wrapped')
  assert.equal(meta.jsonLd, null)
  assert.match(html, /<title>Maya &lt;Dev&gt; \(@maya\) · weekly wrapped · LevelGit<\/title>/)
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/)
  assert.match(html, /<link rel="canonical" href="https:\/\/levelgit\.vercel\.app\/u\/maya\/wrapped\/week" \/>/)
  assert.doesNotMatch(html, /<link rel="canonical" href="https:\/\/levelgit\.vercel\.app\/" \/>/)
})

test('buildWrappedMeta hides private or invalid periods without a canonical', () => {
  for (const [profile, period] of [
    [{ username: 'maya', display_name: 'Secret', bio: 'private', is_public: false }, 'month'],
    [{ username: 'maya', display_name: 'Maya', bio: 'public', is_public: true }, 'year'],
    [null, 'month'],
  ]) {
    const meta = buildWrappedMeta(profile, { period })
    const html = injectMeta(HTML, meta)

    assert.equal(meta.status, 404)
    assert.equal(meta.noindex, true)
    assert.equal(meta.url, null)
    assert.equal(meta.jsonLd, null)
    assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/)
    assert.doesNotMatch(html, /<link rel="canonical"|<meta property="og:url"|Secret|private|Maya/)
  }
})

test('siteUrlForRequest uses SITE_URL in production and preview host in previews', () => {
  const env = globalThis.process.env
  const previous = { VERCEL_ENV: env.VERCEL_ENV, VERCEL_URL: env.VERCEL_URL }
  try {
    env.VERCEL_ENV = 'production'
    env.VERCEL_URL = 'levelgit-abc.vercel.app'
    assert.equal(siteUrlForRequest(new Request('https://levelgit.vercel.app/u/maya')), 'https://levelgit.vercel.app')

    env.VERCEL_ENV = 'preview'
    assert.equal(siteUrlForRequest(new Request('https://levelgit-abc.vercel.app/u/maya')), 'https://levelgit-abc.vercel.app')
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete env[key]
      else env[key] = value
    }
  }
})
