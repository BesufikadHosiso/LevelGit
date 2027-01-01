import { forwardRef } from 'react'
import { addDaysToKey, formatDateKey, formatDuration } from '../../lib/dates'
import { WRAPPED_PALETTE } from './wrappedPalette'
import { POSTER_H, POSTER_W, storyLabel } from './wrappedStories'
import { DayChart, Signature, SkillBars, Stairs } from './wrappedParts'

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
  const hasActivity = (summary?.commitCount || 0) > 0 || (summary?.focusMinutes || 0) > 0
  if (!best?.dateKey || !hasActivity) {
    return { headline: 'A day to build on.', sub: 'Your next session can start the streak.' }
  }
  const d = new Date(`${best.dateKey}T12:00:00Z`)
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long' }).format(d)
  const count = Number(best.commitCount) || 0
  const minutes = Math.max(0, Number(best.totalMinutes) || 0)
  const parts = []
  if (count > 0) parts.push(`${count} commit${count === 1 ? '' : 's'}`)
  if (minutes > 0) parts.push(`${best.minutesLabel} of focus`)
  const sub = parts.join(' · ') || 'A solid day of work.'
  if (summary?.period === 'month') {
    const monthDay = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(d)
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

const NUMBER_FONT = '"Inter Tight", "Geist Sans", system-ui, sans-serif'
const TEXT_FONT = '"Geist Sans", system-ui, sans-serif'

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
      <Stairs steps={4} tone="orange" style={{ left: 60, top: 820, width: 1100 }} />

      <div style={{ position: 'absolute', left: 84, top: 100, fontFamily: NUMBER_FONT, fontSize: 34, fontWeight: 600, letterSpacing: '0.08em', color: p.fg, fontVariantNumeric: 'tabular-nums' }}>
        {range}
      </div>

      <div style={{ position: 'absolute', left: 84, right: 84, top: 210 }}>
        <p style={{ margin: 0, fontFamily: TEXT_FONT, fontSize: 42, lineHeight: 1.2, color: p.fg, maxWidth: 860 }}>
          {kicker}
        </p>
        <h1 style={{ margin: '26px 0 0', fontFamily: NUMBER_FONT, fontSize: 228, lineHeight: 0.84, letterSpacing: '-0.06em', fontWeight: 600, color: p.fg }}>
          {label.split(' ').map((word, i) => (
            <span key={i} style={{ display: 'block' }}>{word}</span>
          ))}
        </h1>
      </div>

      <div style={{ position: 'absolute', left: 84, right: 84, top: 1600, fontFamily: TEXT_FONT, fontSize: 42, lineHeight: 1.2, color: p.fg }}>
        @{summary?.username || 'you'}
      </div>

      <Signature color={p.fg} />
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
      : 'You kept showing up and building, one commit at a time.'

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
      <Stairs steps={2} tone="cream" style={{ left: 380, top: 780, width: 980 }} />

      <div style={{ position: 'absolute', left: 84, top: 100, fontFamily: NUMBER_FONT, fontSize: 34, fontWeight: 600, letterSpacing: '0.08em', color: p.fg, fontVariantNumeric: 'tabular-nums' }}>
        {formatPeriodRange(summary)}
      </div>

      <div style={{ position: 'absolute', left: 84, right: 84, top: 210, maxWidth: 900 }}>
        <div style={{ fontFamily: NUMBER_FONT, fontSize: numberSize, lineHeight: 0.86, letterSpacing: hasNothing ? '-0.04em' : '-0.065em', fontWeight: 600, color: p.fg, maxWidth: 860, textWrap: 'balance', fontVariantNumeric: 'tabular-nums' }}>
          {mainValue}
        </div>
        <div style={{ marginTop: 20, fontFamily: TEXT_FONT, fontSize: hasNothing ? 58 : 84, lineHeight: 0.98, letterSpacing: '-0.04em', fontWeight: 600, color: p.accent, maxWidth: 760 }}>
          {mainLabel}
        </div>
        <p style={{ marginTop: 40, marginBottom: 0, maxWidth: 620, fontFamily: TEXT_FONT, fontSize: 42, lineHeight: 1.3, color: p.fg }}>
          {sentence}
        </p>
      </div>

      <div style={{ position: 'absolute', left: 84, right: 84, bottom: 210, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 40, alignItems: 'end' }}>
        {stats.map((stat) => (
          <div key={stat.label} style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: NUMBER_FONT,
                fontSize: statValueSize(stat.value),
                lineHeight: 1,
                letterSpacing: '-0.04em',
                color: p.fg,
                whiteSpace: 'nowrap',
                overflow: 'visible',
                fontVariantNumeric: 'tabular-nums',
                fontWeight: 600,
              }}
            >
              {stat.value}
            </div>
            <div style={{ marginTop: 16, fontFamily: TEXT_FONT, fontSize: 34, lineHeight: 1.25, color: p.fg }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <Signature color={p.fg} />
    </div>
  )
}

function StorySkills({ summary }) {
  const tone = 'dusk'
  const p = WRAPPED_PALETTE[tone]
  const top = (summary?.topSkills || []).slice(0, 3)
  const real = top.length > 0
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

  const oneSkill = top.length === 1
  const oneCount = Math.max(0, Number(top[0]?.commitCount) || 0)

  return (
    <div className="absolute inset-0" style={{ backgroundColor: p.bg, color: p.fg }}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${p.bg2} 0%, #A8431B 18%, #3A241A 52%, ${p.bg} 100%)` }} />
      <div className="absolute inset-0" style={{ backgroundImage: grainDataUrl(0.06), mixBlendMode: 'soft-light' }} />

      <div style={{ position: 'absolute', left: 84, top: 100, fontFamily: NUMBER_FONT, fontSize: 34, fontWeight: 600, letterSpacing: '0.08em', color: p.fg, fontVariantNumeric: 'tabular-nums' }}>
        {formatPeriodRange(summary)}
      </div>

      <div style={{ position: 'absolute', left: 84, right: 84, top: 210, maxWidth: 920 }}>
        <h2 style={{ margin: 0, fontFamily: TEXT_FONT, fontSize: 112, lineHeight: 0.95, letterSpacing: '-0.045em', fontWeight: 600, textWrap: 'balance', overflowWrap: 'break-word', color: p.fg }}>
          {headline}
        </h2>
        <p style={{ marginTop: 34, marginBottom: 0, maxWidth: 760, fontFamily: TEXT_FONT, fontSize: 42, lineHeight: 1.3, color: p.fg }}>
          {sub}
        </p>
      </div>

      {oneSkill ? (
        <>
          <div style={{ position: 'absolute', left: 84, right: 84, top: 780 }}>
            <div style={{ fontFamily: NUMBER_FONT, fontSize: 220, lineHeight: 0.86, letterSpacing: '-0.06em', fontWeight: 600, color: p.fg, fontVariantNumeric: 'tabular-nums' }}>
              {formatCompactNumber(oneCount)}
            </div>
            <div style={{ marginTop: 20, fontFamily: TEXT_FONT, fontSize: 72, lineHeight: 1, fontWeight: 600, color: p.fg }}>
              {oneCount === 1 ? 'commit' : 'commits'}
            </div>
            <div style={{ marginTop: 28, fontFamily: TEXT_FONT, fontSize: 42, lineHeight: 1.25, fontWeight: 600, color: p.fg, maxWidth: 860, overflowWrap: 'break-word' }}>
              {top[0]?.name}
            </div>
          </div>
          <Stairs steps={3} tone="dusk" style={{ left: 340, top: 1200, width: 760 }} />
        </>
      ) : real ? (
        <SkillBars skills={top} />
      ) : (
        <div style={{ position: 'absolute', left: 84, right: 84, top: 1600, fontFamily: TEXT_FONT, fontSize: 42, lineHeight: 1.3, color: p.fg }}>
          {(summary?.focusMinutes || 0) > 0 ? 'Focus time counted. Skills come next.' : 'One tagged commit will light this up.'}
        </div>
      )}

      <Signature color={p.fg} />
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
  const momentum = summary?.momentum
  const activeDays = Math.max(0, Number(summary?.activeDays) || 0)
  const currentRunDays = Math.max(0, Number(momentum?.currentRunDays) || 0)
  const momentumLine = !hasActivity
    ? 'Start with one small commit.'
    : currentRunDays > 0
      ? `${currentRunDays} ${currentRunDays === 1 ? 'day' : 'days'} of momentum`
      : `${activeDays} ${activeDays === 1 ? 'active day' : 'active days'}`

  const bestLabel = best?.dateKey
    ? formatDateKey(best.dateKey, { includeYear: false })
    : ''

  return (
    <div className="absolute inset-0" style={{ backgroundColor: p.bg, color: p.fg }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 45% at 70% 20%, rgba(255,107,66,0.22) 0%, rgba(255,107,66,0) 70%)' }} />
      <div className="absolute inset-0" style={{ backgroundImage: grainDataUrl(0.06), mixBlendMode: 'soft-light' }} />

      <div style={{ position: 'absolute', left: 84, top: 100, fontFamily: NUMBER_FONT, fontSize: 34, fontWeight: 600, letterSpacing: '0.08em', color: p.fg, fontVariantNumeric: 'tabular-nums' }}>
        {formatPeriodRange(summary)}
      </div>

      <div style={{ position: 'absolute', left: 84, right: 84, top: 210, maxWidth: 940 }}>
        <h2 style={{ margin: 0, fontFamily: TEXT_FONT, fontSize: 116, lineHeight: 0.94, letterSpacing: '-0.05em', fontWeight: 600, textWrap: 'balance', color: p.fg }}>
          {headline}
        </h2>
        <p style={{ marginTop: 34, marginBottom: 0, maxWidth: 760, fontFamily: TEXT_FONT, fontSize: 42, lineHeight: 1.3, color: p.fg }}>
          {sub}
        </p>
      </div>

      <DayChart days={chartDays} bestKey={best?.dateKey} bestLabel={hasActivity ? bestLabel : ''} />

      <div style={{ position: 'absolute', left: 84, right: 84, top: 1600 }}>
        <div style={{ fontFamily: TEXT_FONT, fontSize: 34, color: p.fg, fontWeight: 600 }}>Momentum</div>
        <div style={{ marginTop: 16, fontFamily: TEXT_FONT, fontSize: 58, lineHeight: 1.05, letterSpacing: '-0.03em', fontWeight: 600, color: p.fg, maxWidth: 860 }}>
          {momentumLine}
        </div>
      </div>

      <Signature color={p.fg} />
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
        fontFamily: TEXT_FONT,
        textRendering: 'optimizeLegibility',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      <StoryFrame story={story} summary={safeSummary} />
    </article>
  )
})

export default WrappedArtwork
