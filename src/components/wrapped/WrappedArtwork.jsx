import { forwardRef } from 'react'
import { addDaysToKey, formatDateKey, formatDuration } from '../../lib/dates'
import { WRAPPED_PALETTE } from './wrappedPalette'
import { POSTER_H, POSTER_W, storyLabel } from './wrappedStories'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function formatCompactNumber(value) {
  const n = Number(value) || 0
  return new Intl.NumberFormat('en-US').format(n)
}

function formatMinutesLabel(minutes) {
  const value = Math.max(0, Math.round(Number(minutes) || 0))
  if (value === 0) return '0 min'
  return formatDuration(value) || `${value} min`
}

function fitFontSize(text, { max = 320, min = 120, charsAtMax = 2 }) {
  const len = String(text ?? '').length
  if (len <= charsAtMax) return max
  const scaled = Math.round((max * charsAtMax) / len)
  return clamp(scaled, min, max)
}

function formatPeriodRange(summary) {
  const start = summary?.startKey
  const end = summary?.endKey
  if (!start || !end) return ''
  const startLabel = formatDateKey(start, { includeYear: false })
  const endLabel = formatDateKey(end, { includeYear: true })
  return `${startLabel} – ${endLabel}`
}

function topSkillName(summary) {
  return summary?.topSkills?.[0]?.name || ''
}

function skillBars(summary) {
  const top = (summary?.topSkills || []).slice(0, 3)
  if (top.length === 0) {
    const minutes = Math.max(0, Math.round(Number(summary?.focusMinutes) || 0))
    if (minutes > 0) {
      return [{ name: 'Focus time', value: minutes, max: minutes, empty: true, unit: 'min' }]
    }
    return [{ name: 'Your first skill', value: 1, max: 1, empty: true, unit: '' }]
  }
  const max = Math.max(1, ...top.map((s) => Number(s.commitCount) || 0))
  return top.map((s) => ({
    name: s.name,
    value: Math.max(1, Number(s.commitCount) || 0),
    max,
    empty: false,
    unit: 'commits',
  }))
}

function buildChartDays(summary) {
  const days = summary?.period === 'week' ? 7 : 30
  const end = summary?.endKey
  if (!end) return []
  return Array.from({ length: days }, (_, index) => {
    const dateKey = addDaysToKey(end, -(days - 1 - index))
    const commits = (summary?.byDate?.[dateKey]?.commits) || 0
    const focusMinutes = (summary?.byDate?.[dateKey]?.focusMinutes) || 0
    // Simple visible effort value: commits dominate, focus minutes add weight.
    const value = commits * 30 + Math.max(0, Number(focusMinutes) || 0)
    return { dateKey, commits, focusMinutes, value }
  })
}

function bestDayLabel(summary) {
  const best = summary?.bestDay
  if (!best?.dateKey) return { headline: 'A day to build on.', sub: 'Your next session can start the streak.' }
  const d = new Date(`${best.dateKey}T12:00:00Z`)
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long' }).format(d)
  const count = Number(best.commitCount) || 0
  const minutes = Math.max(0, Number(best.totalMinutes) || 0)
  const parts = []
  if (count > 0) parts.push(`${count} commit${count === 1 ? '' : 's'}`)
  if (minutes > 0) parts.push(`${best.minutesLabel} of focus`)
  const sub = parts.join(' · ') || 'A solid day of work.'
  if (summary?.period === 'month') {
    const monthDay = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(d)
    return { headline: `${monthDay} was your strongest.`, sub }
  }
  return { headline: `${weekday} was your strongest.`, sub }
}

function periodWord(summary) {
  return summary?.period === 'week' ? 'week' : 'month'
}

function grainDataUrl(opacity = 0.055) {
  const svg = `<svg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='${opacity}'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/* ---------- Stairs hero (vector, no dependency) ---------- */
function StairsHero({ stepCount = 4, tone = 'orange', style }) {
  const p = WRAPPED_PALETTE[tone] || WRAPPED_PALETTE.orange
  // Isometric stairs: 4 total possible steps, drawn from bottom-left upward.
  // Each step: a top face, a front face, a side face.
  const allSteps = [
    { x: 0, y: 420, w: 520, d: 150, h: 110 },
    { x: 120, y: 310, w: 430, d: 150, h: 110 },
    { x: 240, y: 200, w: 340, d: 150, h: 110 },
    { x: 360, y: 90, w: 250, d: 150, h: 110 },
  ]
  const activeCount = clamp(stepCount, 1, 4)
  const steps = allSteps.slice(0, activeCount)
  const ghostSteps = allSteps.slice(activeCount)

  const iso = (x, y) => {
    // simple isometric projection
    const ix = 120 + x + y * 0.72
    const iy = 260 + y * 0.38 - x * 0.08
    return [ix, iy]
  }

  const topFace = (s) => {
    const [x0, y0] = iso(s.x, s.y)
    const [x1, y1] = iso(s.x + s.w, s.y)
    const [x2, y2] = iso(s.x + s.w, s.y + s.d)
    const [x3, y3] = iso(s.x, s.y + s.d)
    return `${x0},${y0} ${x1},${y1} ${x2},${y2} ${x3},${y3}`
  }
  const frontFace = (s) => {
    const [x0, y0] = iso(s.x, s.y + s.d)
    const [x1, y1] = iso(s.x + s.w, s.y + s.d)
    const [x2, y2] = [x1, y1 + s.h]
    const [x3, y3] = [x0, y0 + s.h]
    return `${x0},${y0} ${x1},${y1} ${x2},${y2} ${x3},${y3}`
  }
  const sideFace = (s) => {
    const [x0, y0] = iso(s.x + s.w, s.y)
    const [x1, y1] = iso(s.x + s.w, s.y + s.d)
    const [x2, y2] = [x1, y1 + s.h]
    const [x3, y3] = [x0, y0 + s.h]
    return `${x0},${y0} ${x1},${y1} ${x2},${y2} ${x3},${y3}`
  }

  const stroke = tone === 'cream' ? 'rgba(20,20,19,0.22)' : 'rgba(247,242,234,0.28)'
  const topFill = tone === 'cream' ? '#E8E1D5' : 'rgba(247,242,234,0.22)'
  const frontFill = tone === 'cream' ? '#D9D0C0' : 'rgba(20,20,19,0.18)'
  const sideFill = tone === 'cream' ? '#CFC3AF' : 'rgba(20,20,19,0.32)'
  const ghostStroke = tone === 'cream' ? 'rgba(20,20,19,0.12)' : 'rgba(247,242,234,0.16)'

  return (
    <svg viewBox="0 0 1000 820" width="100%" height="100%" style={{ display: 'block', ...style }} aria-hidden="true">
      <defs>
        <linearGradient id={`stair-light-${tone}`} x1="0" x2="0.6" y1="0" y2="1">
          <stop offset="0%" stopColor={tone === 'cream' ? '#FFFFFF' : '#FFE2D6'} stopOpacity={tone === 'cream' ? '0.55' : '0.35'} />
          <stop offset="100%" stopColor={tone === 'cream' ? '#000000' : '#000000'} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Ghost future steps show the "level/stair" progression without claiming them */}
      {ghostSteps.map((s, i) => (
        <g key={`ghost-${i}`}>
          <polygon points={frontFace(s)} fill="none" stroke={ghostStroke} strokeWidth="2" strokeDasharray="10 10" />
          <polygon points={sideFace(s)} fill="none" stroke={ghostStroke} strokeWidth="2" strokeDasharray="10 10" />
          <polygon points={topFace(s)} fill="none" stroke={ghostStroke} strokeWidth="2" strokeDasharray="10 10" />
        </g>
      ))}
      {steps.map((s, i) => (
        <g key={i}>
          <polygon points={frontFace(s)} fill={frontFill} stroke={stroke} strokeWidth="2.5" />
          <polygon points={sideFace(s)} fill={sideFill} stroke={stroke} strokeWidth="2.5" />
          <polygon points={topFace(s)} fill={topFill} stroke={stroke} strokeWidth="2.5" />
          <polygon points={topFace(s)} fill={`url(#stair-light-${tone})`} />
        </g>
      ))}
      {/* A subtle edge highlight on top ledges */}
      {steps.map((s, i) => {
        const [x0, y0] = iso(s.x, s.y)
        const [x1, y1] = iso(s.x + s.w, s.y)
        return <line key={`hl-${i}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke={p.fg} strokeOpacity={tone === 'cream' ? 0.35 : 0.45} strokeWidth="3" strokeLinecap="round" />
      })}
    </svg>
  )
}

/* ---------- Story layouts ---------- */
function StoryOpening({ summary }) {
  const tone = 'orange'
  const p = WRAPPED_PALETTE[tone]
  const label = summary?.period === 'week' ? 'YOUR WEEK' : 'YOUR MONTH'
  const range = formatPeriodRange(summary)
  const hasCommits = (summary?.commitCount || 0) > 0 || (summary?.focusMinutes || 0) > 0
  const kicker = hasCommits ? 'A record of showing up.' : 'A quiet week still counts.'

  return (
    <div className="absolute inset-0" style={{ backgroundColor: p.bg, color: p.fg }}>
      <div className="absolute inset-0" style={{ backgroundImage: grainDataUrl(0.06), mixBlendMode: 'soft-light' }} />
      {/* Giant stair hero fills the middle so the composition has a clear focal object */}
      <div className="absolute" style={{ left: -40, top: 560, width: 1220, height: 1040, opacity: 0.98 }}>
        <StairsHero stepCount={1} tone={tone} />
      </div>
      <div className="absolute inset-0 flex flex-col" style={{ padding: '120px 84px 96px' }}>
        <div className="flex items-start justify-between gap-6">
          <div style={{ fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 28, letterSpacing: '0.16em', textTransform: 'uppercase', color: p.muted }}>
            LevelGit
          </div>
          <div style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 28, color: p.faint, textAlign: 'right' }}>
            {range}
          </div>
        </div>

        <div style={{ marginTop: 72, maxWidth: 940, position: 'relative' }}>
          <p style={{ margin: 0, fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 34, color: p.muted, letterSpacing: '0.01em' }}>
            {kicker}
          </p>
          <h1 style={{ margin: '26px 0 0', fontFamily: '"Inter Tight", "Geist Sans", system-ui, sans-serif', fontSize: 228, lineHeight: 0.84, letterSpacing: '-0.06em', fontWeight: 600 }}>
            {label.split(' ').map((word, i) => (
              <span key={i} style={{ display: 'block' }}>{word}</span>
            ))}
          </h1>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }}>
          <div>
            <div style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 28, color: p.faint }}>
              @{summary?.username || 'you'}
            </div>
            <div style={{ marginTop: 10, fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 28, color: p.faint }}>
              {periodWord(summary)} recap
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StoryEffort({ summary }) {
  const tone = 'cream'
  const p = WRAPPED_PALETTE[tone]
  const count = summary?.commitCount || 0
  const focusMinutes = summary?.focusMinutes || 0
  const hasFocusOnly = count === 0 && focusMinutes > 0
  const hasNothing = count === 0 && focusMinutes === 0

  const mainValue = hasNothing ? 'A fresh start' : hasFocusOnly ? formatMinutesLabel(focusMinutes) : formatCompactNumber(count)
  const mainLabel = hasNothing ? `for your next ${periodWord(summary)}` : hasFocusOnly ? 'of focused work' : (count === 1 ? 'commit' : 'commits')
  const sentence = hasNothing
    ? 'No commits yet. One small session is enough to begin.'
    : hasFocusOnly
      ? `You made space to build this ${periodWord(summary)}.`
      : `You kept showing up and building, one commit at a time.`

  const stats = [
    { label: hasFocusOnly ? 'Commits' : 'Focus time', value: hasFocusOnly ? String(count) : (summary?.focusLabel || '0 min') },
    { label: 'XP earned', value: summary?.xpLabel || '0' },
    { label: 'Active days', value: String(summary?.activeDays || 0) },
  ]

  const numberSize = hasNothing
    ? 128
    : hasFocusOnly
      ? fitFontSize(mainValue, { max: 240, min: 84, charsAtMax: 4 })
      : fitFontSize(String(count), { max: 400, min: 160, charsAtMax: 1 })

  const statValueSize = (value) => {
    const text = String(value ?? '')
    const len = text.length
    const isTime = /hr|min/.test(text)
    if (isTime) {
      if (len <= 5) return 60
      if (len <= 8) return 48
      if (len <= 11) return 40
      return 34
    }
    if (len <= 3) return 64
    if (len <= 5) return 56
    if (len <= 8) return 46
    if (len <= 12) return 38
    return 32
  }

  return (
    <div className="absolute inset-0" style={{ backgroundColor: p.bg, color: p.fg }}>
      <div className="absolute inset-0" style={{ backgroundImage: grainDataUrl(0.04) }} />
      {/* Hero stair object anchors the middle so the layout doesn't float in empty space */}
      <div className="absolute" style={{ right: -120, top: 520, width: 1040, height: 940, opacity: 0.2 }}>
        <StairsHero stepCount={2} tone={tone} />
      </div>
      <div className="absolute" style={{ left: 84, top: 430, width: 520, height: 2, backgroundColor: p.line }} />
      <div className="absolute inset-0 flex flex-col" style={{ padding: '120px 84px 96px' }}>
        <div className="flex items-start justify-between gap-6">
          <div style={{ fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 28, letterSpacing: '0.16em', textTransform: 'uppercase', color: p.muted }}>
            The effort
          </div>
          <div style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 28, color: p.faint }}>
            {formatPeriodRange(summary)}
          </div>
        </div>

        <div style={{ marginTop: 88, position: 'relative', maxWidth: 900 }}>
          <div style={{ fontFamily: hasNothing ? '"Inter Tight", "Geist Sans", system-ui, sans-serif' : '"Geist Mono", ui-monospace, monospace', fontSize: numberSize, lineHeight: 0.86, letterSpacing: hasNothing ? '-0.04em' : '-0.065em', fontWeight: hasNothing ? 600 : 500, color: p.fg, maxWidth: 860, textWrap: 'balance' }}>
            {mainValue}
          </div>
          <div style={{ marginTop: 20, fontFamily: '"Inter Tight", "Geist Sans", system-ui, sans-serif', fontSize: hasNothing ? 58 : 84, lineHeight: 0.98, letterSpacing: '-0.04em', fontWeight: 600, color: p.accent, maxWidth: 760 }}>
            {mainLabel}
          </div>
          <p style={{ marginTop: 40, marginBottom: 0, maxWidth: 620, fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 42, lineHeight: 1.3, color: p.muted }}>
            {sentence}
          </p>
        </div>

        <div style={{ marginTop: 'auto', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 40, borderTop: `1px solid ${p.line}`, paddingTop: 44, alignItems: 'end' }}>
          {stats.map((stat) => (
            <div key={stat.label} style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: '"Geist Mono", ui-monospace, monospace',
                  fontSize: statValueSize(stat.value),
                  lineHeight: 1,
                  letterSpacing: '-0.04em',
                  color: p.fg,
                  whiteSpace: 'nowrap',
                  overflow: 'visible',
                }}
              >
                {stat.value}
              </div>
              <div style={{ marginTop: 16, fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 30, lineHeight: 1.25, color: p.muted }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StorySkills({ summary }) {
  const tone = 'dusk'
  const p = WRAPPED_PALETTE[tone]
  const bars = skillBars(summary)
  const real = (summary?.topSkills || []).length > 0
  const lead = topSkillName(summary)
  const headline = real
    ? `${lead} led the way.`
    : (summary?.focusMinutes || 0) > 0
      ? 'Focus led the way.'
      : 'Your skills are waiting.'
  const sub = real
    ? `The work you returned to most this ${periodWord(summary)}.`
    : (summary?.focusMinutes || 0) > 0
      ? `You logged focus time this ${periodWord(summary)}. Tag a commit to name the skill.`
      : `Tag a commit with a skill and it will show up here.`

  const max = Math.max(1, ...bars.map((b) => b.max || b.value || 1))

  return (
    <div className="absolute inset-0" style={{ backgroundColor: p.bg, color: p.fg }}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${p.bg2} 0%, #A8431B 18%, #3A241A 52%, ${p.bg} 100%)` }} />
      <div className="absolute inset-0" style={{ backgroundImage: grainDataUrl(0.06), mixBlendMode: 'soft-light' }} />
      <div className="absolute" style={{ right: -60, top: 120, width: 860, height: 760, opacity: 0.34 }}>
        <StairsHero stepCount={3} tone={tone} />
      </div>
      <div className="absolute inset-0 flex flex-col" style={{ padding: '120px 84px 96px' }}>
        <div style={{ fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 28, letterSpacing: '0.16em', textTransform: 'uppercase', color: p.muted }}>
          The craft
        </div>

        <div style={{ marginTop: 110, maxWidth: 900 }}>
          <h2 style={{ margin: 0, fontFamily: '"Inter Tight", "Geist Sans", system-ui, sans-serif', fontSize: 112, lineHeight: 0.95, letterSpacing: '-0.045em', fontWeight: 600, textWrap: 'balance', overflowWrap: 'break-word' }}>
            {headline}
          </h2>
          <p style={{ marginTop: 34, marginBottom: 0, maxWidth: 700, fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 38, lineHeight: 1.3, color: p.muted }}>
            {sub}
          </p>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'flex-end', gap: bars.length === 1 ? 0 : 28, minHeight: 760 }}>
          {bars.map((bar, index) => {
            const h = Math.round(220 + ((bar.value / max) * 460))
            // Step-like staggered bottoms
            const lift = (bars.length - index - 1) * 46
            const labelSize = String(bar.name || '').length > 18 ? 30 : 34
            const valueLabel = real ? formatCompactNumber(bar.value) : (bar.unit === 'min' ? formatMinutesLabel(bar.value) : '')
            return (
              <div key={`${bar.name}-${index}`} style={{ flex: bars.length === 1 ? '0 1 520px' : 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', marginBottom: lift, maxWidth: bars.length === 1 ? 560 : undefined }}>
                <div style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 34, color: p.faint, marginBottom: 14, minHeight: 34 }}>
                  {valueLabel}
                </div>
                <div
                  style={{
                    height: h,
                    borderRadius: '18px 18px 4px 4px',
                    background: index === 0 ? 'rgba(247,242,234,0.92)' : index === 1 ? 'rgba(247,242,234,0.42)' : 'rgba(247,242,234,0.22)',
                    border: `1px solid ${p.line}`,
                    boxShadow: index === 0 ? '0 18px 50px rgba(0,0,0,0.18)' : 'none',
                  }}
                />
                <div style={{ marginTop: 20, fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: labelSize, lineHeight: 1.15, fontWeight: 600, color: index === 0 ? p.fg : p.muted, overflowWrap: 'break-word', wordBreak: 'break-word' }}>
                  {bar.name}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StoryBestDay({ summary }) {
  const tone = 'dark'
  const p = WRAPPED_PALETTE[tone]
  const chartDays = buildChartDays(summary)
  const best = summary?.bestDay
  const hasActivity = (summary?.commitCount || 0) > 0 || (summary?.focusMinutes || 0) > 0
  const { headline, sub } = bestDayLabel(summary)
  const max = Math.max(1, ...chartDays.map((d) => d.value))
  const momentum = summary?.momentum
  const momentumLine = !hasActivity
    ? 'Start with one small commit.'
    : momentum?.hasActivity
      ? `${momentum.currentRunDays || 0} day${(momentum.currentRunDays || 0) === 1 ? '' : 's'} of momentum`
      : 'Momentum is ready when you are.'

  // For month view, render a compact 30-bar chart; for week, 7 bars.
  const isWeek = summary?.period === 'week'

  return (
    <div className="absolute inset-0" style={{ backgroundColor: p.bg, color: p.fg }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 45% at 70% 20%, rgba(255,107,66,0.22) 0%, rgba(255,107,66,0) 70%)' }} />
      <div className="absolute inset-0" style={{ backgroundImage: grainDataUrl(0.06), mixBlendMode: 'soft-light' }} />
      <div className="absolute" style={{ right: -80, bottom: 260, width: 900, height: 820, opacity: 0.2 }}>
        <StairsHero stepCount={4} tone={tone} />
      </div>
      <div className="absolute inset-0 flex flex-col" style={{ padding: '120px 84px 96px' }}>
        <div style={{ fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 28, letterSpacing: '0.16em', textTransform: 'uppercase', color: p.muted }}>
          The strongest day
        </div>

        <div style={{ marginTop: 100, maxWidth: 920, position: 'relative' }}>
          <h2 style={{ margin: 0, fontFamily: '"Inter Tight", "Geist Sans", system-ui, sans-serif', fontSize: 116, lineHeight: 0.94, letterSpacing: '-0.05em', fontWeight: 600, textWrap: 'balance' }}>
            {headline}
          </h2>
          <p style={{ marginTop: 34, marginBottom: 0, maxWidth: 720, fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 38, lineHeight: 1.3, color: p.muted }}>
            {sub}
          </p>
        </div>

        <div style={{ marginTop: 96 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${chartDays.length || (isWeek ? 7 : 30)}, minmax(0, 1fr))`,
              gap: isWeek ? 18 : 8,
              alignItems: 'end',
              height: 360,
            }}
            aria-hidden="true"
          >
            {chartDays.map((day) => {
              const isBest = best?.dateKey && day.dateKey === best.dateKey
              const h = day.value > 0 ? Math.max(18, Math.round((day.value / max) * 320)) : 10
              return (
                <div key={day.dateKey} style={{ height: '100%', display: 'flex', alignItems: 'flex-end' }}>
                  <div
                    style={{
                      width: '100%',
                      height: h,
                      borderRadius: 999,
                      background: isBest ? p.accent : 'rgba(246,245,241,0.18)',
                      boxShadow: isBest ? '0 0 0 2px rgba(255,107,66,0.18), 0 12px 30px rgba(255,107,66,0.28)' : 'none',
                      minHeight: 10,
                    }}
                    title={day.dateKey}
                  />
                </div>
              )
            })}
          </div>
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', gap: 16, fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 28, color: p.faint }}>
            <span>{formatDateKey(summary?.startKey, { includeYear: false })}</span>
            <span>{best?.dateKey ? `peak: ${formatDateKey(best.dateKey, { includeYear: false })}` : 'no peak yet'}</span>
            <span>{formatDateKey(summary?.endKey, { includeYear: false })}</span>
          </div>
        </div>

        <div style={{ marginTop: 'auto', borderTop: `1px solid ${p.line}`, paddingTop: 36, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }}>
          <div>
            <div style={{ fontFamily: '"Geist Sans", system-ui, sans-serif', fontSize: 30, color: p.muted }}>Momentum</div>
            <div style={{ marginTop: 10, fontFamily: '"Inter Tight", "Geist Sans", system-ui, sans-serif', fontSize: 54, lineHeight: 1.05, letterSpacing: '-0.03em', fontWeight: 600, color: p.fg }}>
              {momentumLine}
            </div>
          </div>
          <div style={{ textAlign: 'right', fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 28, color: p.faint }}>
            <div>@{summary?.username || 'you'}</div>
            <div style={{ marginTop: 8 }}>levelgit.vercel.app</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StoryFrame({ story, summary }) {
  if (story === 'effort') return <StoryEffort summary={summary} />
  if (story === 'skills') return <StorySkills summary={summary} />
  if (story === 'best-day') return <StoryBestDay summary={summary} />
  return <StoryOpening summary={summary} />
}



/**
 * The artwork is the shareable image. No app UI, no controls.
 * Rendered at fixed 1080x1920 and scaled for preview by the viewer.
 */
const WrappedArtwork = forwardRef(function WrappedArtwork(
  { story = 'opening', summary, username },
  ref,
) {
  const safeSummary = { ...summary, username }
  return (
    <article
      ref={ref}
      data-story={story}
      aria-label={storyLabel(story, safeSummary)}
      className="relative overflow-hidden"
      style={{
        width: POSTER_W,
        height: POSTER_H,
        fontFamily: '"Geist Sans", system-ui, sans-serif',
        textRendering: 'optimizeLegibility',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      <StoryFrame story={story} summary={safeSummary} />
    </article>
  )
})

export default WrappedArtwork
