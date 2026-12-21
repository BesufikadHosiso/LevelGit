import { addDaysToKey, formatCount, todayKeyInTimeZone } from './dates.js'
import { levelProgress, sumCommitXp } from './levels.js'
import { buildDailyActivity, computeMomentum, getActiveDates } from './momentum.js'

const WIDGET_DAYS = 365
const WIDTH = 1200
const HEIGHT = 630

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
      name: truncate(skill.name, 26),
      xp: Math.max(0, Number(skill.xp) || 0),
      level: Math.max(1, Number(skill.level) || 1),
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

function stat({ x, y, label, value, accent }) {
  return `
    <g transform="translate(${x} ${y})">
      <rect width="236" height="132" rx="26" fill="#FFFFFF" fill-opacity="0.045" stroke="#FFFFFF" stroke-opacity="0.12" />
      <rect x="1" y="1" width="234" height="130" rx="25" fill="url(#glassSheen)" fill-opacity="0.35" />
      <text class="label" x="28" y="42">${escapeXml(label)}</text>
      <text class="value" x="28" y="96" fill="${accent}">${escapeXml(value)}</text>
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
          const y = 398 + index * 54
          const track = 470
          const barWidth = Math.max(14, Math.round((skill.xp / maxXp) * track))
          return `
    <g transform="translate(96 ${y})">
      <text class="skill" x="0" y="0">${escapeXml(skill.name)}</text>
      <text class="skill-meta" x="500" y="0" text-anchor="end">L${escapeXml(skill.level)} · ${formatCount(skill.xp)} XP</text>
      <rect x="530" y="-14" width="${track}" height="12" rx="6" fill="#FFFFFF" fill-opacity="0.08" />
      <rect x="530" y="-14" width="${Math.min(track, barWidth)}" height="12" rx="6" fill="url(#bar)" />
      <rect x="530" y="-14" width="${Math.min(track, barWidth)}" height="12" rx="6" fill="url(#barGlow)" fill-opacity="0.35" />
    </g>`
        })
        .join('')
    : `
    <g transform="translate(96 418)">
      <text class="empty">Tag a commit to grow your first skill.</text>
      <text class="empty-sub" y="34">Your top skills will appear here automatically.</text>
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
    <radialGradient id="glowB" cx="0" cy="0" r="1" gradientTransform="translate(220 560) rotate(90) scale(260 360)">
      <stop offset="0%" stop-color="#7C8CFF" stop-opacity="0.28" />
      <stop offset="100%" stop-color="#7C8CFF" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glowC" cx="0" cy="0" r="1" gradientTransform="translate(860 520) rotate(90) scale(180 260)">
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
    .sub { font: 500 24px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #D9E1EB; }
    .handle { font: 500 20px "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; fill: #98A4B5; }
    .eyebrow { font: 600 14px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #95A2B3; letter-spacing: 2.2px; text-transform: uppercase; }
    .label { font: 600 14px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #97A3B4; letter-spacing: 1.8px; text-transform: uppercase; }
    .value { font: 700 48px "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; letter-spacing: -1px; }
    .section { font: 600 14px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #97A3B4; letter-spacing: 2px; text-transform: uppercase; }
    .skill { font: 500 24px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #EEF2F7; }
    .skill-meta { font: 500 18px "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; fill: #9BA7B7; }
    .empty { font: 500 24px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #D7DEE8; }
    .empty-sub { font: 400 18px "Geist Sans", "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif; fill: #97A3B4; }
    .footer { font: 500 18px "Geist Mono", "SF Mono", ui-monospace, Menlo, monospace; fill: #98A4B5; }
  </style>

  <rect width="${WIDTH}" height="${HEIGHT}" rx="44" fill="url(#bg)" />
  <rect width="${WIDTH}" height="${HEIGHT}" rx="44" fill="url(#grid)" />
  <ellipse cx="980" cy="70" rx="420" ry="320" fill="url(#glowA)" />
  <ellipse cx="220" cy="560" rx="360" ry="260" fill="url(#glowB)" />
  <ellipse cx="860" cy="520" rx="260" ry="180" fill="url(#glowC)" />
  <rect width="${WIDTH}" height="${HEIGHT}" rx="44" filter="url(#noise)" opacity="0.35" />
  <rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="43" fill="none" stroke="#FFFFFF" stroke-opacity="0.10" />

  <g filter="url(#softShadow)">
    <rect x="44" y="44" width="${WIDTH - 88}" height="${HEIGHT - 88}" rx="36" fill="url(#glass)" stroke="#FFFFFF" stroke-opacity="0.14" />
    <rect x="45" y="45" width="${WIDTH - 90}" height="${HEIGHT - 90}" rx="35" fill="url(#glassSheen)" fill-opacity="0.28" />
  </g>
  <path d="M80 45 H1120" stroke="#FFFFFF" stroke-opacity="0.12" />

  <g transform="translate(96 112)">
    <text class="eyebrow">Developer momentum</text>
    <text class="brand" y="52">Level<tspan class="brand-accent">Git</tspan></text>
    <text class="sub" y="96">${displayName}</text>
    <text class="handle" y="130">/u/${username}</text>
  </g>

  <g transform="translate(916 84)">
    <rect width="188" height="68" rx="34" fill="#7CFFB2" fill-opacity="0.10" stroke="#7CFFB2" stroke-opacity="0.28" />
    <circle cx="36" cy="34" r="6" fill="#7CFFB2" />
    <text class="mono" x="58" y="42" font-size="24" fill="#DFFFEF">LVL ${level}</text>
  </g>

  ${stat({ x: 96, y: 210, label: 'Streak', value: streakValue, accent: '#FFB08F' })}
  ${stat({ x: 352, y: 210, label: 'Commits', value: commitsValue, accent: '#F5F5F3' })}
  ${stat({ x: 608, y: 210, label: 'Total XP', value: xpValue, accent: '#7CFFB2' })}

  <g transform="translate(864 210)">
    <rect width="240" height="132" rx="26" fill="#FFFFFF" fill-opacity="0.035" stroke="#FFFFFF" stroke-opacity="0.10" />
    <text class="label" x="28" y="42">Momentum</text>
    <text class="sans" x="28" y="86" font-size="30" fill="#EAF0F6">${view.streakDays > 0 ? 'Building daily' : 'Ready to start'}</text>
    <text class="mono" x="28" y="114" font-size="16" fill="#98A4B5">real work, tracked</text>
  </g>

  <text class="section" x="96" y="390">Top skills</text>
  <line x1="96" y1="406" x2="1104" y2="406" stroke="#FFFFFF" stroke-opacity="0.10" />
  ${skillRows}

  <text class="footer" x="96" y="574">levelgit.vercel.app/u/${username}</text>
  <text class="footer" x="1104" y="574" text-anchor="end">proof of work</text>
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
  <text class="mono" x="96" y="548" font-size="20" fill="#98A4B5">levelgit.vercel.app</text>
</svg>
`
}
