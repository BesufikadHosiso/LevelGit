export const LEVEL_THRESHOLDS = [0, 60, 150, 300, 600, 1000, 1600, 2500, 4000, 6500]

export const LEVEL_LABELS = [
  'Beginner',
  'Learner',
  'Practitioner',
  'Builder',
  'Skilled',
  'Advanced',
  'Expert',
  'Mentor',
  'Master',
  'Legend',
]

export function commitXp(commit) {
  const duration = Math.max(0, Math.min(Number(commit?.duration_minutes) || 0, 120))
  const evidenceBonus = commit?.evidence_url ? 10 : 0
  return Math.round(25 + duration / 4 + evidenceBonus)
}

export function sumCommitXp(commits = []) {
  return commits.reduce((total, commit) => total + commitXp(commit), 0)
}

export function xpForLevelStart(level) {
  const safeLevel = Math.max(1, Math.min(Number(level) || 1, LEVEL_THRESHOLDS.length))
  return LEVEL_THRESHOLDS[safeLevel - 1] ?? 0
}

export function levelProgress(totalXp) {
  const xp = Math.max(0, Number(totalXp) || 0)
  let index = 0
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i += 1) {
    if (xp >= LEVEL_THRESHOLDS[i]) index = i
  }
  const level = index + 1
  const currentThreshold = LEVEL_THRESHOLDS[index]
  const nextThreshold = LEVEL_THRESHOLDS[index + 1] ?? null
  const span = nextThreshold === null ? null : nextThreshold - currentThreshold
  const intoLevel = xp - currentThreshold
  return {
    xp,
    level,
    currentThreshold,
    nextThreshold,
    intoLevel,
    xpForNext: nextThreshold === null ? 0 : nextThreshold - xp,
    progress: nextThreshold === null ? 1 : Math.min(1, intoLevel / span),
    isMaxLevel: nextThreshold === null,
  }
}
