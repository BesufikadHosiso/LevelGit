import { addDaysToKey, formatCount, todayKeyInTimeZone } from './dates.js'
import { levelProgress, sumCommitXp } from './levels.js'
import { buildDailyActivity, computeMomentum, getActiveDates } from './momentum.js'

const WIDGET_DAYS = 365
const WIDTH = 1200
const HEIGHT = 600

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
    .sort((a, b) => {
      const commitsDiff = (Number(b.commit_count) || 0) - (Number(a.commit_count) || 0)
      if (commitsDiff !== 0) return commitsDiff
      const xpDiff = (Number(b.xp) || 0) - (Number(a.xp) || 0)
      if (xpDiff !== 0) return xpDiff
      return (Number(b.level) || 0) - (Number(a.level) || 0)
    })
    .slice(0, 1)
    .map((skill) => ({
      name: truncate(skill.name, 28),
      xp: Math.max(0, Number(skill.xp) || 0),
      level: Math.max(1, Number(skill.level) || 1),
      commitCount: Math.max(0, Number(skill.commit_count) || 0),
    }))

  return {
    username: profile?.username || '',
    displayName: truncate(profile?.display_name || `@${profile?.username || 'developer'}`, 38),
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
      select: 'name,xp,level,commit_count',
      order: 'xp.desc',
      limit: 20,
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

function stat({ x, y, label, value, accent, note }) {
  return `
    <g transform="translate(${x} ${y})">
      <rect width="320" height="148" rx="28" fill="#FFFFFF" fill-opacity="0.045" stroke="#FFFFFF" stroke-opacity="0.12" />
      <rect x="1" y="1" width="318" height="146" rx="27" fill="url(#glassSheen)" fill-opacity="0.35" />
      <text class="label" x="30" y="44">${escapeXml(label)}</text>
      <text class="value" x="30" y="102" fill="${accent}">${escapeXml(value)}</text>
      <text class="note" x="30" y="126">${escapeXml(note)}</text>
    </g>`
}

export function renderWidgetSvg(view) {
  const username = escapeXml(view.username)
  const displayName = escapeXml(view.displayName)
  const streakValue = `${formatCount(view.streakDays)}d`
  const commitsValue = formatCount(view.commitCount)
  const xpValue = formatCount(view.totalXp)
  const level = view.level || 1
  const skill = (view.topSkills || [])[0]
  const progress = skill ? Math.min(1, Math.max(0.08, (Number(skill.xp) || 0) / Math.max(1, Number(view.totalXp) || Number(skill.xp) || 1))) : 0
  const barTrack = 760
  const barWidth = Math.round(barTrack * progress)

  const skillBlock = skill
    ? `
    <g transform="translate(96 404)">
      <text class="section" x="0" y="0">Top skill</text>
      <line x1="0" y1="18" x2="1008" y2="18" stroke="#FFFFFF" stroke-opacity="0.10" />
      <text class="skill" x="0" y="72">${escapeXml(skill.name)}</text>
      <text class="skill-meta" x="0" y="104">Level ${escapeXml(skill.level)} · ${formatCount(skill.commitCount)} commits · ${formatCount(skill.xp)} XP</text>
      <g transform="translate(248 62)">
        <rect width="${barTrack}" height="14" rx="7" fill="#FFFFFF" fill-opacity="0.08" />
        <rect width="${Math.max(18, barWidth)}" height="14" rx="7" fill="url(#bar)" />
        <rect width="${Math.max(18, barWidth)}" height="14" rx="7" fill="url(#barGlow)" fill-opacity="0.35" />
      </g>
    </g>`
    : `
    <g transform="translate(96 404)">
      <text class="section" x="0" y="0">Top skill</text>
      <line x1="0" y1="18" x2="1008" y2="18" stroke="#FFFFFF" stroke-opacity="0.10" />
      <text class="empty" x="0" y="72">No skill tracked yet.</text>
      <text class="empty-sub" x="0" y="104">Tag a commit with a skill to feature it here.</text>
    </g>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title desc">
  <title id="title">LevelGit progress for ${username}</title>
  <desc id="desc">Level ${level}, ${escapeXml(streakValue)} streak, ${commitsValue} commits, ${xpValue} XP.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0E1117" />
      <stop offset="55%" stop-color="#0B0D12" />
      <stop offset="100%" stop-color="#121018" />
    </linearGradient>
    <radialGradient id="glowA" cx="0" cy="0" r="1" gradientTransform="translate(980 70) rotate(90) scale(320 420)">
      <stop offset="0%" stop-color="#7CFFB2" stop-opacity="0.34" />
      <stop offset="100%" stop-color="#7CFFB2" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glowB" cx="0" cy="0" r="1" gradientTransform="translate(220 540) rotate(90) scale(260 360)">
      <stop offset="0%" stop-color="#7C8CFF" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#7C8CFF" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glowC" cx="0" cy="0" r="1" gradientTransform="translate(860 500) rotate(90) scale(180 260)">
      <stop offset="0%" stop-color="#FF8B6A" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#FF8B6A" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.03" />
    </linearGradient>
    <linearGradient id="glassSheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.18" />
      <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.0" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.06" />
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#7CFFB2" />
      <stop offset="100%" stop-color="#3ECF8E" />
    </linearGradient>
    <linearGradient id="barGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </linearGradient>
    <pattern id="grid" x="0" y="0" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M36 0H0V36" fill="none" stroke="#FFFFFF" stroke-opacity="0.028" />
    </pattern>
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" result="noise" />
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.06 0" />
    </filter>
    <filter id="softShadow" x="-5%" y="-10%" width="110%" height="130%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000000" flood-opacity="0.35" />
    </filter>
  </defs>
  <style>
    .sans { font-family: "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; }
    .mono { font-family: "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; }
    .brand { font: 700 40px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #F5F5F3; letter-spacing: -0.5px; }
    .brand-accent { fill: #7CFFB2; }
    .sub { font: 500 26px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #D9E1EB; }
    .handle { font: 500 20px "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; fill: #98A4B5; }
    .eyebrow { font: 600 14px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #95A2B3; letter-spacing: 2.2px; text-transform: uppercase; }
    .label { font: 600 14px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #97A3B4; letter-spacing: 1.8px; text-transform: uppercase; }
    .value { font: 700 52px "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; letter-spacing: -1px; }
    .note { font: 500 15px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #8E98A8; }
    .section { font: 600 14px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #97A3B4; letter-spacing: 2px; text-transform: uppercase; }
    .skill { font: 600 34px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #F3F6FA; letter-spacing: -0.4px; }
    .skill-meta { font: 500 18px "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; fill: #A0ACBC; }
    .empty { font: 500 28px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #D7DEE8; }
    .empty-sub { font: 400 18px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #97A3B4; }
  </style>

  <rect width="${WIDTH}" height="${HEIGHT}" rx="44" fill="url(#bg)" />
  <rect width="${WIDTH}" height="${HEIGHT}" rx="44" fill="url(#grid)" />
  <ellipse cx="980" cy="70" rx="420" ry="320" fill="url(#glowA)" />
  <ellipse cx="220" cy="540" rx="360" ry="260" fill="url(#glowB)" />
  <ellipse cx="860" cy="500" rx="260" ry="180" fill="url(#glowC)" />
  <rect width="${WIDTH}" height="${HEIGHT}" rx="44" filter="url(#noise)" opacity="0.35" />
  <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="43" fill="none" stroke="#FFFFFF" stroke-opacity="0.10" />

  <g filter="url(#softShadow)">
    <rect x="44" y="44" width="${WIDTH - 88}" height="${HEIGHT - 88}" rx="36" fill="url(#glass)" stroke="#FFFFFF" stroke-opacity="0.14" />
    <rect x="45" y="45" width="${WIDTH - 90}" height="${HEIGHT - 90}" rx="35" fill="url(#glassSheen)" fill-opacity="0.28" />
  </g>
  <path d="M80 45 H1120" stroke="#FFFFFF" stroke-opacity="0.12" />

  <g transform="translate(96 112)">
    <text class="eyebrow">Developer progress</text>
    <text class="brand" y="52">Level<tspan class="brand-accent">Git</tspan></text>
    <text class="sub" y="98">${displayName}</text>
    <text class="handle" y="132">/u/${username}</text>
  </g>

  <g transform="translate(916 84)">
    <rect width="188" height="68" rx="34" fill="#7CFFB2" fill-opacity="0.10" stroke="#7CFFB2" stroke-opacity="0.28" />
    <circle cx="36" cy="34" r="6" fill="#7CFFB2" />
    <text class="mono" x="58" y="42" font-size="24" fill="#DFFFEF">LVL ${level}</text>
  </g>

  ${stat({ x: 96, y: 214, label: 'Streak', value: streakValue, accent: '#FFB08F', note: 'days in motion' })}
  ${stat({ x: 440, y: 214, label: 'Commits', value: commitsValue, accent: '#F5F5F3', note: 'work logged' })}
  ${stat({ x: 784, y: 214, label: 'Total XP', value: xpValue, accent: '#7CFFB2', note: 'earned from real work' })}

  ${skillBlock}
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
      <stop offset="0%" stop-color="#0E1117" />
      <stop offset="100%" stop-color="#0B0D12" />
    </linearGradient>
    <radialGradient id="glowA" cx="0" cy="0" r="1" gradientTransform="translate(980 70) rotate(90) scale(320 420)">
      <stop offset="0%" stop-color="#7CFFB2" stop-opacity="0.30" />
      <stop offset="100%" stop-color="#7CFFB2" stop-opacity="0" />
    </radialGradient>
    <pattern id="grid" x="0" y="0" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M36 0H0V36" fill="none" stroke="#FFFFFF" stroke-opacity="0.028" />
    </pattern>
  </defs>
  <style>
    .sans { font-family: "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; }
    .mono { font-family: "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; }
  </style>
  <rect width="${WIDTH}" height="${HEIGHT}" rx="44" fill="url(#bg)" />
  <rect width="${WIDTH}" height="${HEIGHT}" rx="44" fill="url(#grid)" />
  <ellipse cx="980" cy="70" rx="420" ry="320" fill="url(#glowA)" />
  <rect x="44" y="44" width="${WIDTH - 88}" height="${HEIGHT - 88}" rx="36" fill="#FFFFFF" fill-opacity="0.05" stroke="#FFFFFF" stroke-opacity="0.14" />
  <text class="sans" x="96" y="132" font-size="40" font-weight="700" fill="#F5F5F3">Level<tspan fill="#7CFFB2">Git</tspan></text>
  <text class="sans" x="96" y="270" font-size="52" font-weight="600" fill="#F5F5F3">${safeTitle}</text>
  <text class="sans" x="96" y="324" font-size="26" fill="#A7B0BE">${safeDescription}</text>
</svg>
`
}
