import { getOfficialPathForRow } from '../../data/officialPaths.js'

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'basics', 'build', 'building', 'course',
  'for', 'foundations', 'from', 'fundamentals', 'guide', 'in', 'intro',
  'introduction', 'learn', 'learning', 'of', 'path', 'practice', 'skills',
  'the', 'to', 'with', 'your',
])

export function tokenize(value) {
  return String(value || '')
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token))
}

function tokenOverlap(left, right, { minLength = 2 } = {}) {
  const set = new Set(right.filter((token) => token.length >= minLength))
  return left.filter((token) => token.length >= minLength && set.has(token)).length
}

function sortedSteps(path) {
  return [...(path?.path_steps ?? [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  )
}

/** Skills derived from real commit_skills → skills links, most practiced first. */
export function rankRecentSkills(commits = [], limit = 10) {
  const byId = new Map()
  commits.slice(0, limit).forEach((commit, index) => {
    for (const skill of commit?.skills ?? []) {
      if (!skill?.id) continue
      const entry = byId.get(skill.id) ?? {
        id: skill.id,
        name: skill.name,
        slug: skill.slug,
        count: 0,
        firstIndex: index,
        lastCommittedAt: commit.committed_at ?? null,
      }
      entry.count += 1
      entry.firstIndex = Math.min(entry.firstIndex, index)
      byId.set(skill.id, entry)
    }
  })
  return [...byId.values()].sort(
    (a, b) => b.count - a.count || a.firstIndex - b.firstIndex || String(a.name).localeCompare(String(b.name)),
  )
}

/**
 * Scores how strongly an active path belongs to a skill, using official track
 * language/keywords or real path title/description/step overlap (single- and
 * multi-skill paths alike). Returns 0 when there is no genuine relationship.
 */
export function scorePathForSkill(path, skill) {
  if (!path || !skill) return 0
  const official = getOfficialPathForRow(path)
  const name = String(skill.name || '').trim().toLowerCase()
  const slug = String(skill.slug || '').trim().toLowerCase()
  const skillTokens = tokenize(skill.name)
  const titleTokens = tokenize(
    [path.title, official?.title, official?.language].filter(Boolean).join(' '),
  )
  const descriptionTokens = tokenize(
    [path.description, official?.description].filter(Boolean).join(' '),
  )
  const keywords = (official?.keywords ?? []).map((keyword) => String(keyword).toLowerCase())

  let score = 0
  if (official?.language && (official.language.toLowerCase() === name || official.language.toLowerCase() === slug)) {
    score += 100
  }
  if (official?.title && official.title.toLowerCase() === name) score += 80
  if (keywords.includes(slug) || keywords.includes(name)) score += 55
  score += tokenOverlap(skillTokens, titleTokens) * 45
  score += tokenOverlap(skillTokens, descriptionTokens, { minLength: 3 }) * 12

  const stepMatches = sortedSteps(path).filter((step) =>
    tokenOverlap(skillTokens, tokenize(step.title), { minLength: 3 }) > 0,
  ).length
  score += Math.min(stepMatches, 3) * 8

  return score
}

/**
 * Answers "Which skill am I currently developing, and where should I continue
 * learning?" using only real commit/skill/path relationships. Never fabricates
 * progress or falls back to displaying a latest commit as the main content.
 */
export function selectContinuation({ commits = [], paths = [], skillLevels = [] } = {}) {
  const activePaths = [...(paths ?? [])].filter((path) => path?.status === 'active')
  const recentSkills = rankRecentSkills(commits)
  const levelBySkill = new Map(
    (skillLevels ?? []).map((row) => [row.skill_id, row]),
  )
  const skills = recentSkills.map((skill) => ({
    ...skill,
    level: levelBySkill.get(skill.id)?.level ?? null,
    lastCommittedAt: skill.lastCommittedAt ?? levelBySkill.get(skill.id)?.last_committed_at ?? null,
  }))

  const buildPathResult = (path, skill, score = 0) => {
    const steps = sortedSteps(path)
    const nextStep = steps.find((step) => !step.done) ?? null
    return {
      kind: 'path',
      skill,
      path,
      official: getOfficialPathForRow(path),
      nextStep,
      doneCount: steps.filter((step) => step.done).length,
      stepCount: steps.length,
      score,
      relatedSkills: skills
        .filter((candidate) => scorePathForSkill(path, candidate) > 0)
        .slice(0, 3)
        .map((candidate) => ({
          id: candidate.id,
          name: candidate.name,
          level: candidate.level,
        })),
    }
  }

  let best = null
  for (const skill of skills.slice(0, 3)) {
    for (const path of activePaths) {
      const score = scorePathForSkill(path, skill)
      if (score <= 0) continue
      if (!best || score > best.score) best = { path, skill, score }
    }
  }
  if (best) return buildPathResult(best.path, best.skill, best.score)

  // Standalone skill in progress, even without a matching path.
  if (skills.length > 0) {
    return {
      kind: 'skill',
      skill: skills[0],
      activePathCount: activePaths.length,
    }
  }

  // No skill-tagged commits yet: show the most recently updated active path.
  const freshestPath = [...activePaths].sort((a, b) =>
    String(b.updated_at ?? '').localeCompare(String(a.updated_at ?? '')),
  )[0]
  if (freshestPath) return buildPathResult(freshestPath, null)

  // Data-driven fallback when skills exist but no commits or paths are present.
  const topLevel = [...(skillLevels ?? [])].sort(
    (a, b) => (Number(b.xp) || 0) - (Number(a.xp) || 0),
  )[0]
  if (topLevel) {
    return {
      kind: 'skill',
      skill: {
        id: topLevel.skill_id,
        name: topLevel.name,
        slug: topLevel.slug,
        level: topLevel.level ?? null,
        lastCommittedAt: topLevel.last_committed_at ?? null,
      },
      activePathCount: 0,
    }
  }

  return { kind: 'empty' }
}
