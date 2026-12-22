import test from 'node:test'
import assert from 'node:assert/strict'
import { escapeHtml, initialsFor, isTrustedAvatarUrl, normalizeUsername, profileDescription, profileTitle, trimText } from './seo.js'

test('normalizeUsername allows canonical handles only', () => {
  assert.equal(normalizeUsername('Maya_Dev'), 'maya_dev')
  assert.equal(normalizeUsername(' bad name '), '')
  assert.equal(normalizeUsername('ab'), '')
  assert.equal(normalizeUsername('ok_name-1'), '')
})

test('escapeHtml escapes markup-sensitive characters', () => {
  assert.equal(escapeHtml(`<b>"x" & 'y'</b>`), '&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;')
})

test('trimText collapses whitespace and limits length', () => {
  assert.equal(trimText('  hello   world  ', 20), 'hello world')
  assert.equal(trimText('abcdef', 5), 'abcd…')
})

test('profile title/description fall back safely', () => {
  assert.equal(profileTitle({ username: 'maya', display_name: 'Maya' }), 'Maya (@maya) · LevelGit')
  assert.match(profileDescription({ username: 'maya', bio: '' }), /@maya/)
})

test('trusted avatar hosts are allowlisted', () => {
  assert.equal(isTrustedAvatarUrl('https://avatars.githubusercontent.com/u/1?v=4'), true)
  assert.equal(isTrustedAvatarUrl('https://project.supabase.co/storage/v1/object/public/avatars/a.png'), true)
  assert.equal(isTrustedAvatarUrl('https://evil.example.com/a.png'), false)
  assert.equal(isTrustedAvatarUrl('javascript:alert(1)'), false)
})

test('initialsFor handles names', () => {
  assert.equal(initialsFor('Maya Okafor'), 'MO')
  assert.equal(initialsFor('maya'), 'MA')
})
