import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))

test('vercel.json routes wrapped before the profile rewrite', () => {
  const wrappedIndex = rewrites.findIndex((rule) => rule.source === '/u/:username/wrapped/:period')
  const profileIndex = rewrites.findIndex((rule) => rule.source === '/u/:username')
  const catchAllIndex = rewrites.findIndex((rule) => rule.source === '/((?!api/).*)')

  assert.ok(wrappedIndex >= 0)
  assert.ok(wrappedIndex < profileIndex)
  assert.ok(profileIndex < catchAllIndex)
  assert.equal(rewrites[wrappedIndex].destination, '/api/u/:username?wrapped=:period')
  assert.equal(rewrites[profileIndex].destination, '/api/u/:username')
})

test('vercel.json routes sitemap and OG image APIs', () => {
  assert.ok(rewrites.some((rule) => rule.source === '/sitemap.xml' && rule.destination === '/api/sitemap.xml'))
  assert.ok(rewrites.some((rule) => rule.source === '/api/og/:username\\.png' && rule.destination === '/api/og/:username?username=:username'))
  assert.ok(rewrites.some((rule) => rule.source === '/api/og/:username\\.svg' && rule.destination === '/api/og/:username?username=:username'))
  assert.ok(rewrites.some((rule) => rule.source === '/api/widget/:username\\.svg' && rule.destination === '/api/widget/:username'))
})
