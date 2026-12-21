import { addDaysToKey, formatCount, todayKeyInTimeZone } from './dates.js'
import { levelProgress, sumCommitXp } from './levels.js'
import { buildDailyActivity, computeMomentum, getActiveDates } from './momentum.js'

const WIDGET_DAYS = 365
const WIDTH = 920
const HEIGHT = 360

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
      name: truncate(skill.name, 22),
      xp: Math.max(0, Number(skill.xp) || 0),
      level: Math.max(1, Number(skill.level) || 1),
    }))

  return {
    username: profile?.username || '',
    displayName: truncate(profile?.display_name || `@${profile?.username || 'developer'}`, 34),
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

function statCard({ x, y, label, value, accent }) {
  return `
    <g transform="translate(${x} ${y})">
      <rect width="176" height="86" rx="18" fill="#141821" stroke="#273041" />
      <text class="label" x="20" y="32">${escapeXml(label)}</text>
      <text class="value" x="20" y="66" fill="${accent}">${escapeXml(value)}</text>
    </g>`
}

export function renderWidgetSvg(view) {
  const username = escapeXml(view.username)
  const displayName = escapeXml(view.displayName)
  const streakValue = `${formatCount(view.streakDays)}d`
  const commitsValue = formatCount(view.commitCount)
  const xpValue = formatCount(view.totalXp)
  const level = view.level || 1
  const skills = (view.topSkills || []).slice(0, 3)
  const maxXp = Math.max(1, ...skills.map((skill) => skill.xp))

  const skillRows = skills.length
    ? skills
        .map((skill, index) => {
          const y = 212 + index * 42
          const barWidth = Math.max(10, Math.round((skill.xp / maxXp) * 420))
          return `
    <text class="skill" x="56" y="${y}">${escapeXml(skill.name)}</text>
    <text class="skill-meta" x="500" y="${y}" text-anchor="end">L${escapeXml(skill.level)} · ${formatCount(skill.xp)} XP</text>
    <rect x="520" y="${y - 11}" width="344" height="10" rx="5" fill="#202633"/>
    <rect x="520" y="${y - 11}" width="${barWidth > 344 ? 344 : barWidth}" height="10" rx="5" fill="url(#bar)" />`
        })
        .join('')
    : `
    <text class="empty" x="56" y="238">Tag a commit to grow your first skill.</text>
    <text class="empty-sub" x="56" y="266">Your top skills will appear here automatically.</text>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title desc">
  <title id="title">LevelGit progress for ${username}</title>
  <desc id="desc">Level ${level}, ${escapeXml(streakValue)} streak, ${commitsValue} commits, ${xpValue} XP.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#10141B" />
      <stop offset="100%" stop-color="#0B0D12" />
    </linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7CFFB2" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#7C8CFF" stop-opacity="0.0" />
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#7CFFB2" />
      <stop offset="100%" stop-color="#44C27A" />
    </linearGradient>
    <pattern id="grid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="#FFFFFF" stroke-opacity="0.03" />
    </pattern>
  </defs>
  <style>
    .sans { font-family: "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; }
    .mono { font-family: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace; }
    .brand { font: 700 28px "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; fill: #F5F5F3; }
    .brand-accent { fill: #7CFFB2; }
    .sub { font: 500 18px "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; fill: #A7B0BE; }
    .handle { font: 500 17px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace; fill: #8E98A8; }
    .label { font: 600 13px "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; fill: #8E98A8; letter-spacing: 1.2px; text-transform: uppercase; }
    .value { font: 700 34px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace; }
    .section { font: 600 13px "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; fill: #8E98A8; letter-spacing: 1.4px; text-transform: uppercase; }
    .skill { font: 500 20px "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; fill: #EEF2F7; }
    .skill-meta { font: 500 15px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace; fill: #9AA5B5; }
    .empty { font: 500 20px "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; fill: #D7DEE8; }
    .empty-sub { font: 400 16px "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; fill: #8E98A8; }
    .footer { font: 500 15px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace; fill: #8E98A8; }
  </style>

  <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="28" fill="url(#bg)" stroke="#2A3342" />
  <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="28" fill="url(#grid)" />
  <ellipse cx="760" cy="10" rx="260" ry="170" fill="url(#glow)" />
  <ellipse cx="120" cy="330" rx="220" ry="120" fill="#7C8CFF" fill-opacity="0.08" />

  <g transform="translate(56 58)">
    <text class="brand">Level<tspan class="brand-accent">Git</tspan></text>
    <text class="sub" x="0" y="38">${displayName}</text>
    <text class="handle" x="0" y="64">/u/${username}</text>
  </g>

  <g transform="translate(700 34)">
    <rect width="164" height="54" rx="27" fill="#132219" stroke="#2E6A4A" />
    <circle cx="30" cy="27" r="5" fill="#7CFFB2" />
    <text class="mono" x="48" y="33" font-size="20" fill="#DFFFEF">LVL ${level}</text>
  </g>

  ${statCard({ x: 56, y: 108, label: 'Streak', value: streakValue, accent: '#FFB08F' })}
  ${statCard({ x: 252, y: 108, label: 'Commits', value: commitsValue, accent: '#F5F5F3' })}
  ${statCard({ x: 448, y: 108, label: 'Total XP', value: xpValue, accent: '#7CFFB2' })}

  <rect x="644" y="108" width="220" height="86" rx="18" fill="#141821" stroke="#273041" />
  <text class="label" x="664" y="140">Momentum</text>
  <text class="sans" x="664" y="170" font-size="22" fill="#D7DEE8">${view.streakDays > 0 ? 'Building daily' : 'Ready to start'}</text>

  <text class="section" x="56" y="232">Top skills</text>
  <line x1="56" y1="246" x2="864" y2="246" stroke="#FFFFFF" stroke-opacity="0.08" />
  ${skillRows}

  <text class="footer" x="56" y="332">levelgit.vercel.app/u/${username}</text>
  <text class="footer" x="864" y="332" text-anchor="end">real work, tracked</text>
</svg>
`
}

export function renderWidgetError(title, description) {
  const safeTitle = escapeXml(title)
  const safeDescription = escapeXml(description)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title desc">
  <title id="title">${safeTitle}</title>
  <desc id="desc">${safeDescription}</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#10141B" />
      <stop offset="100%" stop-color="#0B0D12" />
    </linearGradient>
  </defs>
  <style>
    .sans { font-family: "Geist Sans", "Inter", "Segoe UI", Arial, sans-serif; }
    .mono { font-family: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace; }
  </style>
  <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="28" fill="url(#bg)" stroke="#2A3342" />
  <text class="sans" x="56" y="72" font-size="30" font-weight="700" fill="#F5F5F3">Level<tspan fill="#7CFFB2">Git</tspan></text>
  <text class="sans" x="56" y="150" font-size="34" font-weight="600" fill="#F5F5F3">${safeTitle}</text>
  <text class="sans" x="56" y="190" font-size="20" fill="#A7B0BE">${safeDescription}</text>
  <text class="mono" x="56" y="320" font-size="16" fill="#8E98A8">levelgit.vercel.app</text>
</svg>
`
}
