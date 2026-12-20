const now = new Date()
const daysAgo = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString()
const dateDaysAgo = (days) => daysAgo(days).slice(0, 10)

export const SAMPLE_PROFILE = {
  id: 'sample-profile',
  username: 'demo',
  display_name: 'Maya Okafor',
  avatar_url: null,
  bio: 'Learning full-stack engineering, one commit at a time.',
  goal: 'React, TypeScript, and system design — with proof for every step.',
  github_username: 'maya',
  is_public: true,
  timezone: 'UTC',
  momentum_started_on: dateDaysAgo(42),
  created_at: daysAgo(42),
}

export const SAMPLE_SKILLS = [
  { id: 'sample-skill-react', name: 'React', slug: 'react', color_key: 'indigo' },
  { id: 'sample-skill-typescript', name: 'TypeScript', slug: 'typescript', color_key: 'indigo' },
  { id: 'sample-skill-design', name: 'System design', slug: 'system-design', color_key: 'moss' },
]

export const SAMPLE_SKILL_LEVELS = [
  {
    skill_id: SAMPLE_SKILLS[0].id,
    user_id: SAMPLE_PROFILE.id,
    name: SAMPLE_SKILLS[0].name,
    slug: SAMPLE_SKILLS[0].slug,
    color_key: SAMPLE_SKILLS[0].color_key,
    commit_count: 14,
    total_minutes: 620,
    xp: 780,
    last_committed_at: daysAgo(1),
    level: 5,
  },
  {
    skill_id: SAMPLE_SKILLS[1].id,
    user_id: SAMPLE_PROFILE.id,
    name: SAMPLE_SKILLS[1].name,
    slug: SAMPLE_SKILLS[1].slug,
    color_key: SAMPLE_SKILLS[1].color_key,
    commit_count: 11,
    total_minutes: 480,
    xp: 540,
    last_committed_at: daysAgo(2),
    level: 4,
  },
  {
    skill_id: SAMPLE_SKILLS[2].id,
    user_id: SAMPLE_PROFILE.id,
    name: SAMPLE_SKILLS[2].name,
    slug: SAMPLE_SKILLS[2].slug,
    color_key: SAMPLE_SKILLS[2].color_key,
    commit_count: 6,
    total_minutes: 300,
    xp: 260,
    last_committed_at: daysAgo(5),
    level: 3,
  },
]

const sampleCommit = (id, hash, title, insight, built, evidence, minutes, days, skills) => ({
  id,
  user_id: SAMPLE_PROFILE.id,
  short_hash: hash,
  title,
  insight,
  built,
  evidence_url: evidence,
  evidence_label: 'View evidence',
  duration_minutes: minutes,
  energy: 'high',
  committed_at: daysAgo(days),
  created_at: daysAgo(days),
  updated_at: daysAgo(days),
  commit_skills: skills.map((skill) => ({ commit_id: id, skill_id: skill.id, skills: skill })),
})

export const SAMPLE_COMMITS = [
  sampleCommit(
    'sample-commit-1',
    'a3f9c2',
    'Understood how useEffect cleanup actually works',
    'Cleanup runs before the next effect, not only when a component disappears.',
    'A small subscription demo with a visible connect/disconnect log.',
    'https://github.com/maya/demos/pull/8',
    25,
    1,
    [SAMPLE_SKILLS[0]],
  ),
  sampleCommit(
    'sample-commit-2',
    '7b21e0',
    'Wrote a recursive descent parser for a toy language',
    'A grammar becomes simple functions when each rule owns its own input cursor.',
    'A tokenizer and parser with a tiny evaluation step.',
    'https://github.com/maya/parse-notes/pull/4',
    45,
    2,
    [SAMPLE_SKILLS[1]],
  ),
  sampleCommit(
    'sample-commit-3',
    'c04d18',
    'Fixed auth redirects by reading the callback URL twice',
    'The first redirect lost the query string; preserving it fixed the loop.',
    'A callback handler that keeps the requested destination.',
    'https://github.com/maya/auth-lab/pull/2',
    70,
    4,
    [SAMPLE_SKILLS[2]],
  ),
]

export const SAMPLE_FOCUS_SESSIONS = [
  { id: 'sample-focus-1', started_at: daysAgo(1), ended_at: daysAgo(1), duration_minutes: 25 },
  { id: 'sample-focus-2', started_at: daysAgo(2), ended_at: daysAgo(2), duration_minutes: 45 },
  { id: 'sample-focus-3', started_at: daysAgo(4), ended_at: daysAgo(4), duration_minutes: 50 },
  { id: 'sample-focus-4', started_at: daysAgo(6), ended_at: daysAgo(6), duration_minutes: 30 },
]

export const SAMPLE_GITHUB_ACTIVITY = [
  { date: dateDaysAgo(3), contribution_count: 3 },
  { date: dateDaysAgo(5), contribution_count: 2 },
  { date: dateDaysAgo(9), contribution_count: 4 },
]
