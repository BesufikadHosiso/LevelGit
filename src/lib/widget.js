import { addDaysToKey, formatCount, todayKeyInTimeZone } from './dates.js'
import { levelProgress, sumCommitXp } from './levels.js'
import { buildDailyActivity, computeMomentum, getActiveDates } from './momentum.js'

const WIDGET_DAYS = 365
const WIDTH = 460
const HEIGHT = 200

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function truncate(value, max) {
  const text = String(value ?? '')
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function restUrl(base, table, params) {
  const url = new URL(`/rest/v1/${table}`, base)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value))
  }
  return url.toString()
}

/** Builds the small public data set used by the README widget. */
export function buildWidgetViewModel({
  profile,
  commits = [],
  githubActivity = [],
  skillLevels = [],
  todayKey,
}) {
  const timeZone = profile?.timezone || 'UTC'
  const totalXp = sumCommitXp(commits)
  const byDate = buildDailyActivity({ commits, githubActivity, timeZone })
  const momentum = computeMomentum({
    activeDates: getActiveDates(byDate),
    startedOn: profile?.momentum_started_on,
    today: todayKey || todayKeyInTimeZone(timeZone),
  })
  const topSkills = [...skillLevels]
    .sort((a, b) => (Number(b.xp) || 0) - (Number(a.xp) || 0))
    .slice(0, 3)
    .map((skill) => ({
      name: truncate(skill.name, 18),
      xp: Math.max(0, Number(skill.xp) || 0),
      level: Math.max(1, Number(skill.level) || 1),
    }))

  return {
    username: profile?.username || '',
    displayName: truncate(profile?.display_name || `@${profile?.username || 'developer'}`, 28),
    commitCount: commits.length,
    totalXp,
    level: levelProgress(totalXp).level,
    streakDays: momentum.currentRunDays,
    topSkills,
  }
}

/** Fetches only public rows; Supabase RLS still enforces visibility. */
export async function fetchWidgetData({ username, supabaseUrl, anonKey, fetchImpl = fetch }) {
  const normalized = String(username || '').trim().toLowerCase()
  if (!/^[a-z0-9_]{3,24}$/.test(normalized)) return null
  if (!supabaseUrl || !anonKey) throw new Error('Supabase is not configured for the widget.')

  const headers = { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
  const request = async (table, params) => {
    const response = await fetchImpl(restUrl(supabaseUrl, table, params), { headers })
    if (!response.ok) throw new Error(`Supabase ${table} request failed (${response.status})`)
    return response.json()
  }

  const profiles = await request('profiles', {
    username: `eq.${normalized}`,
    is_public: 'eq.true',
    select: 'id,username,display_name,timezone,momentum_started_on',
    limit: 1,
  })
  const profile = profiles[0]
  if (!profile) return null

  const todayKey = todayKeyInTimeZone(profile.timezone || 'UTC')
  const startDate = addDaysToKey(todayKey, -WIDGET_DAYS)
  const userId = `eq.${profile.id}`

  const [commits, githubActivity, skillLevels] = await Promise.all([
    request('commits', {
      user_id: userId,
      committed_at: `gte.${startDate}T00:00:00Z`,
      select: 'committed_at,duration_minutes,evidence_url',
      limit: 1000,
    }),
    request('github_daily_activity', {
      user_id: userId,
      date: `gte.${startDate}`,
      select: 'date,contribution_count',
      limit: 1000,
    }),
    request('skill_levels', {
      user_id: userId,
      select: 'name,xp,level',
      order: 'xp.desc',
      limit: 3,
    }),
  ])

  return buildWidgetViewModel({
    profile,
    commits,
    githubActivity,
    skillLevels,
    todayKey,
  })
}

export function renderWidgetSvg(view) {
  const username = escapeXml(view.username)
  const displayName = escapeXml(view.displayName)
  const streak = `${formatCount(view.streakDays)} ${view.streakDays === 1 ? 'day' : 'days'}`
  const level = view.level || 1
  const skills = (view.topSkills || []).slice(0, 3)
  const maxXp = Math.max(1, ...skills.map((skill) => skill.xp))

  const skillRows = skills
    .map((skill, index) => {
      const y = 112 + index * 27
      const barWidth = Math.max(2, Math.round((skill.xp / maxXp) * 210))
      return `
    <text class="sans" x="24" y="${y}" font-size="12" fill="CanvasText">${escapeXml(skill.name)}</text>
    <text class="mono" x="300" y="${y}" font-size="11" fill="GrayText">L${escapeXml(skill.level)} · ${formatCount(skill.xp)} XP</text>
    <rect x="24" y="${y + 6}" width="210" height="5" rx="2.5" fill="GrayText" fill-opacity="0.25"/>
    <rect x="24" y="${y + 6}" width="${barWidth}" height="5" rx="2.5" fill="LinkText"/>\n`
    })
    .join('')

  const emptyRow = `
    <text class="sans" x="24" y="116" font-size="12" fill="GrayText">Tag a commit to start a skill.</text>\n`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title desc">
  <title id="title">LevelGit progress for ${username}</title>
  <desc id="desc">Level ${level}, ${escapeXml(streak)} streak, ${formatCount(view.commitCount)} commits.</desc>
  <style>
    .sans { font-family: "Geist Sans", system-ui, sans-serif; }
    .mono { font-family: "Geist Mono", ui-monospace, monospace; }
  </style>
  <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="16" fill="Canvas" stroke="CanvasText" stroke-opacity="0.18"/>
  <text class="sans" x="24" y="34" font-size="16" font-weight="600" fill="CanvasText">LevelGit</text>
  <text class="mono" x="${WIDTH - 24}" y="34" font-size="11" text-anchor="end" fill="GrayText">/u/${username}</text>
  <text class="sans" x="24" y="62" font-size="14" fill="CanvasText">${displayName}</text>
  <rect x="${WIDTH - 104}" y="18" width="80" height="28" rx="14" fill="Highlight" fill-opacity="0.16"/>
  <text class="mono" x="${WIDTH - 64}" y="37" font-size="13" text-anchor="middle" fill="CanvasText">LVL ${level}</text>
  <text class="mono" x="24" y="86" font-size="11" fill="GrayText">${escapeXml(streak)} streak · ${formatCount(view.commitCount)} commits · ${formatCount(view.totalXp)} XP</text>
  <line x1="24" y1="96" x2="${WIDTH - 24}" y2="96" stroke="CanvasText" stroke-opacity="0.12"/>
  ${skills.length ? skillRows : emptyRow}
</svg>
`
}

export function renderWidgetError(title, description) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(title)}</title>
  <desc id="desc">${escapeXml(description)}</desc>
  <style>.sans { font-family: "Geist Sans", system-ui, sans-serif; }</style>
  <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="16" fill="Canvas" stroke="CanvasText" stroke-opacity="0.18"/>
  <text class="sans" x="24" y="34" font-size="16" font-weight="600" fill="CanvasText">LevelGit</text>
  <text class="sans" x="24" y="92" font-size="15" fill="CanvasText">${escapeXml(title)}</text>
  <text class="sans" x="24" y="116" font-size="12" fill="GrayText">${escapeXml(description)}</text>
</svg>
`
}
