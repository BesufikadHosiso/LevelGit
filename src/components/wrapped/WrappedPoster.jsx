import { forwardRef } from 'react'
import { addDaysToKey } from '../../lib/dates'

const BRAND = {
  light: {
    bg: '#F6F5F1',
    surface: '#FFFFFF',
    ink: '#141413',
    muted: '#5F5E58',
    accent: '#B93A18',
    accentSoft: '#FBE8E1',
    moss: '#1F7A4D',
    indigo: '#2F4BE0',
    border: 'rgba(20,20,19,.12)',
    heat: ['#EBE9E2', '#D7E4D4', '#A9C59F', '#719667', '#426D3C'],
  },
  dark: {
    bg: '#0B0C0E',
    surface: '#121317',
    ink: '#EDEDEB',
    muted: '#9A9C9F',
    accent: '#FF6B42',
    accentSoft: 'rgba(255,107,66,.14)',
    moss: '#3ECF8E',
    indigo: '#7C8CFF',
    border: 'rgba(237,237,234,.12)',
    heat: ['#1A1C21', '#263B2B', '#355B3C', '#4B7950', '#6D9A68'],
  },
}

const STORIES = [
  { id: 'progress', theme: 'light', label: 'Your progress' },
  { id: 'activity', theme: 'dark', label: 'You showed up' },
  { id: 'growth', theme: 'dark', label: 'You grew' },
  { id: 'momentum', theme: 'light', label: 'Keep building' },
]

function formatPeriodDate(dateKey) {
  if (!dateKey) return ''
  const date = new Date(`${dateKey}T12:00:00`)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date)
}

function BrandHeader({ theme, index, periodLabel }) {
  const palette = BRAND[theme]
  const logo = theme === 'dark' ? '/brand/logo-dark.svg' : '/brand/logo-light.svg'
  return (
    <header className="flex items-center justify-between" style={{ color: palette.ink }}>
      <div className="flex items-center gap-4">
        <img src={logo} alt="" width="66" height="66" className="h-[66px] w-[66px] object-contain" />
        <span className="text-[36px] font-semibold tracking-[-0.055em]">LevelGit</span>
      </div>
      <div className="flex flex-col items-end gap-3">
        <span className="text-[22px] font-medium tabular-nums" style={{ color: palette.muted }}>
          {String(index + 1).padStart(2, '0')} / 04
        </span>
        <div className="h-[8px] w-[140px] overflow-hidden rounded-full" style={{ background: palette.border }}>
          <div className="h-full rounded-full" style={{ width: `${((index + 1) / 4) * 100}%`, background: palette.accent }} />
        </div>
      </div>
    </header>
  )
}

function StoryShell({ story, index, periodLabel, username, children }) {
  const palette = BRAND[story.theme]
  return (
    <article
      className="relative flex h-full w-full flex-col overflow-hidden select-none"
      style={{
        width: 1080,
        height: 1920,
        boxSizing: 'border-box',
        padding: '104px 88px 92px',
        background: palette.bg,
        color: palette.ink,
        fontFamily: '"Geist Sans", system-ui, sans-serif',
      }}
      aria-label={`LevelGit Wrapped ${story.label} for @${username}`}
    >
      <div className="pointer-events-none absolute -right-[240px] top-[340px] h-[720px] w-[720px] rounded-full" style={{ border: `2px solid ${palette.accent}22` }} />
      <div className="pointer-events-none absolute -bottom-[360px] -left-[280px] h-[760px] w-[760px] rounded-full" style={{ border: `2px solid ${palette.accent}18` }} />
      <div className="relative z-10 flex h-full flex-col">
        <BrandHeader theme={story.theme} index={index} periodLabel={periodLabel} />
        {children(palette)}
        <footer className="mt-auto flex items-end justify-between border-t pt-7" style={{ borderColor: palette.border }}>
          <div>
            <p className="text-[20px] font-semibold tracking-tight">Wrapped · {periodLabel}</p>
            <p className="mt-2 text-[18px]" style={{ color: palette.muted }}>@{username}</p>
          </div>
          <p className="text-[18px] font-medium" style={{ color: palette.muted }}>levelgit.vercel.app</p>
        </footer>
      </div>
    </article>
  )
}

function ActivityHeatmap({ summary, palette }) {
  const days = summary.period === 'week' ? 7 : 30
  const dates = Array.from({ length: days }, (_, index) =>
    addDaysToKey(summary.endKey, -(days - 1 - index)),
  )
  return (
    <div className="mt-14 rounded-[34px] border p-8" style={{ borderColor: palette.border, background: palette.surface }}>
      <div className="grid grid-cols-7 gap-3">
        {dates.map((date) => {
          const count = Number(summary.byDate?.[date]?.heat) || 0
          const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : count <= 7 ? 3 : 4
          return <span key={date} title={date} className="aspect-square rounded-[9px]" style={{ background: palette.heat[level] }} />
        })}
      </div>
      <div className="mt-7 flex items-center justify-between text-[18px]" style={{ color: palette.muted }}>
        <span>{formatPeriodDate(summary.startKey)}</span>
        <span>{formatPeriodDate(summary.endKey)}</span>
      </div>
    </div>
  )
}

function GrowthBars({ skills, palette }) {
  const maxXp = Math.max(1, ...skills.map((skill) => skill.xp))
  if (!skills.length) {
    return <p className="mt-12 text-[28px]" style={{ color: palette.muted }}>Your next commit will start building this story.</p>
  }
  return (
    <div className="mt-14 space-y-7">
      {skills.slice(0, 3).map((skill, index) => (
        <div key={skill.id || skill.name}>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <span className="text-[28px] font-semibold">{skill.name}</span>
            <span className="text-[22px] tabular-nums" style={{ color: palette.muted }}>{skill.xp} XP</span>
          </div>
          <div className="h-[18px] overflow-hidden rounded-full" style={{ background: palette.border }}>
            <div className="h-full rounded-full" style={{ width: `${Math.max(5, (skill.xp / maxXp) * 100)}%`, background: [palette.accent, palette.moss, palette.indigo][index] }} />
          </div>
        </div>
      ))}
    </div>
  )
}

const WrappedPoster = forwardRef(function WrappedPoster({ username, displayName, summary, storyIndex = 0 }, ref) {
  const index = Math.min(3, Math.max(0, storyIndex))
  const story = STORIES[index]
  const name = displayName || `@${username}`
  const periodLabel = summary.periodLabel || 'Period'
  const xpValue = summary.xpLabel || '0'
  const topSkills = summary.topSkills || []
  const palette = BRAND[story.theme]

  return (
    <div ref={ref} className="h-full w-full">
      <StoryShell story={story} index={index} periodLabel={periodLabel} username={username}>
        {(colors) => {
          if (index === 0) return (
            <section className="relative mt-24 flex flex-1 flex-col">
              <p className="text-[24px] font-semibold uppercase tracking-[0.2em]" style={{ color: colors.accent }}>{periodLabel} recap</p>
              <h1 className="mt-9 max-w-[820px] text-[112px] font-semibold leading-[0.91] tracking-[-0.065em]">
                Your<br />progress<span style={{ color: colors.accent }}>.</span>
              </h1>
              <p className="mt-9 max-w-[720px] text-[34px] leading-[1.3]" style={{ color: colors.muted }}>
                {name} kept turning ideas into real work.
              </p>
              <div className="mt-16 grid grid-cols-2 gap-5">
                <div className="rounded-[30px] p-8" style={{ background: '#141413', color: '#F6F5F1' }}>
                  <p className="text-[20px] uppercase tracking-[0.16em] text-white/60">Commits</p>
                  <p className="mt-5 text-[88px] font-semibold leading-none tracking-[-0.06em] tabular-nums">{summary.commitCount}</p>
                  <p className="mt-4 text-[22px] text-white/65">work sessions logged</p>
                </div>
                <div className="rounded-[30px] border p-8" style={{ borderColor: colors.border, background: colors.surface }}>
                  <p className="text-[20px] uppercase tracking-[0.16em]" style={{ color: colors.muted }}>XP earned</p>
                  <p className="mt-5 text-[78px] font-semibold leading-none tracking-[-0.06em] tabular-nums" style={{ color: colors.accent }}>{xpValue}</p>
                  <p className="mt-4 text-[22px]" style={{ color: colors.muted }}>from this {periodLabel.toLowerCase()}</p>
                </div>
              </div>
              <div className="absolute bottom-[220px] right-[8px] flex h-[360px] w-[280px] items-end justify-center">
                <div className="absolute bottom-0 right-0 h-[250px] w-[210px] rounded-[34px] shadow-xl" style={{ background: 'linear-gradient(145deg,#D75A36,#8F2B14)', transform: 'rotate(-12deg)' }} />
                <div className="absolute bottom-[88px] right-[105px] h-[280px] w-[150px] rounded-[30px]" style={{ background: 'linear-gradient(145deg,#F18A67,#B93A18)', transform: 'rotate(8deg)' }} />
                <div className="absolute bottom-[12px] right-[155px] h-[160px] w-[150px] rounded-[28px]" style={{ background: 'linear-gradient(145deg,#FFF8F2,#E9D8CD)', transform: 'rotate(-8deg)' }} />
              </div>
              <div className="mt-auto pb-8">
                <p className="text-[25px] font-medium" style={{ color: colors.muted }}>A little progress, repeated, becomes momentum.</p>
              </div>
            </section>
          )

          if (index === 1) return (
            <section className="mt-24 flex flex-1 flex-col">
              <p className="text-[24px] font-semibold uppercase tracking-[0.2em]" style={{ color: colors.accent }}>Consistency</p>
              <h1 className="mt-9 max-w-[820px] text-[112px] font-semibold leading-[0.91] tracking-[-0.065em]">
                You showed<br />up<span style={{ color: colors.accent }}>.</span>
              </h1>
              <p className="mt-10 text-[38px] leading-[1.2]" style={{ color: colors.muted }}>
                Active on <strong className="text-[72px] font-semibold" style={{ color: colors.accent }}>{summary.activeDays}</strong> days this {periodLabel.toLowerCase()}.
              </p>
              <ActivityHeatmap summary={summary} palette={colors} />
              <div className="mt-10 grid grid-cols-2 gap-5">
                <div className="rounded-[28px] border p-7" style={{ borderColor: colors.border, background: colors.surface }}>
                  <p className="text-[19px] uppercase tracking-[0.13em]" style={{ color: colors.muted }}>Current streak</p>
                  <p className="mt-4 text-[58px] font-semibold tabular-nums">{summary.momentum?.currentRunDays ?? 0} days</p>
                </div>
                <div className="rounded-[28px] border p-7" style={{ borderColor: colors.border, background: colors.surface }}>
                  <p className="text-[19px] uppercase tracking-[0.13em]" style={{ color: colors.muted }}>GitHub contributions</p>
                  <p className="mt-4 text-[58px] font-semibold tabular-nums">{summary.githubCount ?? 0}</p>
                </div>
              </div>
              <p className="mt-auto pt-10 text-[28px]" style={{ color: colors.muted }}>Every mark is a day you made time to build.</p>
            </section>
          )

          if (index === 2) return (
            <section className="mt-24 flex flex-1 flex-col">
              <p className="text-[24px] font-semibold uppercase tracking-[0.2em]" style={{ color: colors.accent }}>Learning and growth</p>
              <h1 className="mt-9 text-[112px] font-semibold leading-[0.91] tracking-[-0.065em]">
                You grew<span style={{ color: colors.accent }}>.</span>
              </h1>
              <p className="mt-12 text-[28px]" style={{ color: colors.muted }}>You earned</p>
              <p className="mt-2 text-[104px] font-semibold leading-none tracking-[-0.065em] tabular-nums" style={{ color: colors.ink }}>{xpValue}<span className="ml-3 text-[46px]" style={{ color: colors.accent }}>XP</span></p>
              <p className="mt-5 text-[26px]" style={{ color: colors.muted }}>by recording work and learning along the way.</p>
              <div className="mt-14 rounded-[34px] border p-8" style={{ borderColor: colors.border, background: colors.surface }}>
                <p className="text-[20px] font-semibold uppercase tracking-[0.16em]" style={{ color: colors.muted }}>Skills in this period</p>
                <GrowthBars skills={topSkills} palette={colors} />
              </div>
              <div className="mt-auto pt-10">
                <p className="text-[30px] font-semibold">Small steps compound.</p>
                <p className="mt-2 text-[23px]" style={{ color: colors.muted }}>Keep investing in your craft.</p>
              </div>
            </section>
          )

          return (
            <section className="mt-24 flex flex-1 flex-col">
              <p className="text-[24px] font-semibold uppercase tracking-[0.2em]" style={{ color: colors.accent }}>Your momentum</p>
              <h1 className="mt-9 max-w-[850px] text-[112px] font-semibold leading-[0.91] tracking-[-0.065em]">
                Keep<br />building<span style={{ color: colors.accent }}>.</span>
              </h1>
              <p className="mt-12 text-[28px]" style={{ color: colors.muted }}>{summary.timeLabel || 'Time logged'}</p>
              <p className="mt-2 text-[112px] font-semibold leading-none tracking-[-0.065em] tabular-nums">{summary.focusLabel || '0 min'}</p>
              <p className="mt-4 text-[27px]" style={{ color: colors.muted }}>captured during this {periodLabel.toLowerCase()}.</p>
              <div className="mt-16 rounded-[34px] p-8" style={{ background: colors.accentSoft, color: colors.ink }}>
                <p className="text-[20px] font-semibold uppercase tracking-[0.14em]" style={{ color: colors.accent }}>The work adds up</p>
                <div className="mt-6 flex items-end justify-between gap-5">
                  <div>
                    <p className="text-[54px] font-semibold leading-none tabular-nums">{summary.commitCount}</p>
                    <p className="mt-2 text-[20px]" style={{ color: colors.muted }}>commits</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[54px] font-semibold leading-none tabular-nums">{summary.activeDays}</p>
                    <p className="mt-2 text-[20px]" style={{ color: colors.muted }}>active days</p>
                  </div>
                </div>
              </div>
              <div className="mt-auto pt-12">
                <p className="text-[35px] font-semibold">On to the next level.</p>
                <p className="mt-3 text-[24px]" style={{ color: colors.muted }}>Your next commit is another step forward.</p>
              </div>
            </section>
          )
        }}
      </StoryShell>
    </div>
  )
})

export default WrappedPoster
