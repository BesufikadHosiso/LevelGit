import test from 'node:test'
import assert from 'node:assert/strict'
import { buildWidgetViewModel, renderWidgetSvg } from './widget.js'

const commits = [
  { committed_at: '2026-12-18T12:00:00Z', duration_minutes: 50, evidence_url: 'https://x.dev' },
  { committed_at: '2026-12-17T12:00:00Z', duration_minutes: 25, evidence_url: null },
]

test('widget view model aggregates public activity into a compact level summary', () => {
  const view = buildWidgetViewModel({
    profile: { username: 'demo', display_name: 'Demo Learner', timezone: 'UTC', momentum_started_on: '2026-12-01' },
    commits,
    githubActivity: [],
    skillLevels: [{ name: 'React', xp: 300, level: 4, commit_count: 12 }],
    todayKey: '2026-12-18',
  })

  assert.equal(view.username, 'demo')
  assert.equal(view.commitCount, 2)
  assert.equal(view.streakDays, 2)
  assert.equal(view.topSkills[0].name, 'React')
  assert.equal(view.topSkills[0].commitCount, 12)
  assert.ok(view.totalXp > 0)
  assert.ok(view.level >= 1)
})

test('widget SVG escapes profile text and keeps valid XML', () => {
  const svg = renderWidgetSvg({
    username: 'demo<&">\'',
    level: 3,
    streakDays: 2,
    commitCount: 2,
    totalXp: 100,
    topSkills: [{ name: 'React', xp: 100, level: 3, commitCount: 4 }],
  })

  assert.match(svg, /demo&lt;&amp;&quot;&gt;&apos;/)
  assert.match(svg, /@demo&lt;&amp;&quot;&gt;&apos;/)
  assert.match(svg, /LVL 3/)
  assert.match(svg, /<svg xmlns=/)
})
