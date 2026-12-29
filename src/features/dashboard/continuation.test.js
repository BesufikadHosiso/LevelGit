import assert from 'node:assert/strict'
import { test } from 'node:test'
import { rankRecentSkills, scorePathForSkill, selectContinuation } from './continuation.js'

const skill = (id, name, slug = name.toLowerCase()) => ({ id, name, slug })

const commit = (id, skills, committedAt = '2026-12-28T10:00:00Z', title = `Commit ${id}`) => ({
  id,
  title,
  committed_at: committedAt,
  skills,
})

const step = (id, title, position, done = false) => ({
  id,
  title,
  position,
  done,
  resource_url: `https://example.com/${id}`,
  resource_label: `Guide ${id}`,
})

test('rankRecentSkills prefers the most practiced and most recent skill', () => {
  const javascript = skill('s1', 'JavaScript')
  const python = skill('s2', 'Python')
  // Commits are newest-first, matching dashboard query ordering.
  const ranked = rankRecentSkills([
    commit('c3', [javascript], '2026-12-28T11:00:00Z'),
    commit('c2', [javascript, python], '2026-12-28T10:00:00Z'),
    commit('c1', [python], '2026-12-28T09:00:00Z'),
  ])
  assert.equal(ranked[0].id, 's1')
  assert.equal(ranked[0].count, 2)
  assert.equal(ranked[1].id, 's2')
})

test('official language path matches the current skill and returns its next step', () => {
  const javascript = skill('s1', 'JavaScript')
  const path = {
    id: 'p1',
    title: 'JavaScript foundations',
    status: 'active',
    template_id: 'javascript',
    template_level: 'beginner',
    updated_at: '2026-12-01T00:00:00Z',
    path_steps: [step('st1', 'Grammar', 1, true), step('st2', 'Functions', 2)],
  }

  const result = selectContinuation({
    commits: [commit('c1', [javascript])],
    paths: [path],
    skillLevels: [{ skill_id: 's1', name: 'JavaScript', level: 3, xp: 200 }],
  })

  assert.equal(result.kind, 'path')
  assert.equal(result.skill.name, 'JavaScript')
  assert.equal(result.skill.level, 3)
  assert.equal(result.path.id, 'p1')
  assert.equal(result.nextStep.title, 'Functions')
  assert.equal(result.doneCount, 1)
  assert.equal(result.stepCount, 2)
})

test('single-skill custom path matches by exact title without official metadata', () => {
  const rust = skill('s1', 'Rust')
  const path = {
    id: 'p1',
    title: 'Rust ownership',
    description: 'Work through borrowing and lifetimes.',
    status: 'active',
    path_steps: [step('st1', 'Ownership rules', 1)],
  }
  const result = selectContinuation({ commits: [commit('c1', [rust])], paths: [path] })
  assert.equal(result.kind, 'path')
  assert.equal(result.skill.name, 'Rust')
  assert.equal(result.nextStep.title, 'Ownership rules')
})

test('multi-skill path identifies related skills from real commits', () => {
  const javascript = skill('s1', 'JavaScript')
  const react = skill('s2', 'React')
  const path = {
    id: 'p1',
    title: 'React and JavaScript components',
    status: 'active',
    path_steps: [step('st1', 'Components', 1)],
  }
  const result = selectContinuation({
    commits: [
      commit('c1', [react, javascript], '2026-12-28T11:00:00Z'),
      commit('c2', [react], '2026-12-28T10:00:00Z'),
    ],
    paths: [path],
  })
  assert.equal(result.kind, 'path')
  assert.ok(result.relatedSkills.some((entry) => entry.name === 'JavaScript'))
  assert.ok(result.relatedSkills.some((entry) => entry.name === 'React'))
})

test('unrelated active paths never claim to belong to a skill', () => {
  const python = skill('s1', 'Python')
  const go = skill('s2', 'Go')
  const pythonPath = {
    id: 'p1',
    title: 'Python data scripting',
    status: 'active',
    path_steps: [step('st1', 'Lists', 1)],
  }
  const goPath = {
    id: 'p2',
    title: 'Go concurrency',
    status: 'active',
    statusLabel: 'active',
    updated_at: '2026-12-20T00:00:00Z',
    path_steps: [step('st2', 'Channels', 1)],
  }
  assert.equal(scorePathForSkill(pythonPath, go), 0)
  const result = selectContinuation({
    commits: [commit('c1', [python])],
    paths: [pythonPath, goPath],
  })
  assert.equal(result.kind, 'path')
  assert.equal(result.path.id, 'p1')
  assert.equal(result.skill.name, 'Python')
})

test('standalone skill fallback uses level data when no path matches', () => {
  const typescript = skill('s1', 'TypeScript')
  const result = selectContinuation({
    commits: [commit('c1', [typescript])],
    paths: [{ id: 'p1', title: 'SQL joins', status: 'active', path_steps: [] }],
    skillLevels: [{ skill_id: 's1', name: 'TypeScript', level: 2, xp: 90 }],
  })
  assert.equal(result.kind, 'skill')
  assert.equal(result.skill.name, 'TypeScript')
  assert.equal(result.skill.level, 2)
  assert.equal(result.activePathCount, 1)
})

test('falls back to most recently updated active path when no skill commits exist', () => {
  const paths = [
    { id: 'p1', title: 'Older path', status: 'active', updated_at: '2026-11-01T00:00:00Z', path_steps: [step('a', 'Step A', 1)] },
    { id: 'p2', title: 'Newer path', status: 'active', updated_at: '2026-12-20T00:00:00Z', path_steps: [step('b', 'Step B', 1)] },
  ]
  const result = selectContinuation({ commits: [], paths })
  assert.equal(result.kind, 'path')
  assert.equal(result.path.id, 'p2')
  assert.equal(result.skill, null)
  assert.equal(result.nextStep.title, 'Step B')
})

test('uses top skill level when no commits or paths exist, and empty state otherwise', () => {
  const fromLevels = selectContinuation({
    skillLevels: [
      { skill_id: 's1', name: 'Python', level: 4, xp: 400 },
      { skill_id: 's2', name: 'Git', level: 2, xp: 100 },
    ],
  })
  assert.equal(fromLevels.kind, 'skill')
  assert.equal(fromLevels.skill.name, 'Python')
  assert.equal(fromLevels.skill.level, 4)

  assert.deepEqual(selectContinuation(), { kind: 'empty' })
})
