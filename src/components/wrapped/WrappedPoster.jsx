import { forwardRef } from 'react'
import { addDaysToKey } from '../../lib/dates'

const PALETTE = {
  bg: '#F6F5F1',
  surface: '#FFFFFF',
  inset: '#EFEDE6',
  ink: '#141413',
  muted: '#5F5E58',
  faint: '#6F6D66',
  border: 'rgba(20,20,19,.12)',
  accent: '#B93A18',
  accentSoft: '#FBE8E1',
  moss: '#1F7A4D',
  mossSoft: '#E2F2E9',
  indigo: '#2F4BE0',
  heat: ['#EBE9E2', '#CDE8D8', '#8FCCA8', '#3F9A6B', '#1F7A4D'],
}

const STORIES = [
  { id: 'progress', label: 'Your progress' },
  { id: 'activity', label: 'You showed up' },
  { id: 'growth', label: 'You grew' },
  { id: 'momentum', label: 'Keep building' },
]

function formatPeriodDate(dateKey) {
  if (!dateKey) return ''
  const date = new Date(`${dateKey}T12:00:00`)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date)
}

function BrandHeader({ index }) {
  return (
    <header className="flex items-center justify-between border-b pb-8" style={{ borderColor: PALETTE.border }}>
      <div className="flex items-center gap-4">
        <img src="/brand/logo-light.svg" alt="" width="50" height="50" className="h-[50px] w-[50px] object-contain" />
        <span className="text-[30px] font-semibold tracking-[-0.05em]">LevelGit</span>
      </div>
      <div className="flex items-center gap-5">
        <div className="flex gap-2" aria-hidden="true">
          {STORIES.map((story, storyIndex) => (
            <span
              key={story.id}
              className="h-[7px] w-[30px] rounded-full"
              style={{ background: storyIndex <= index ? PALETTE.accent : PALETTE.border }}
            />
          ))}
        </div>
        <span className="text-[20px] font-medium tabular-nums" style={{ color: PALETTE.muted }}>
          {String(index + 1).padStart(2, '0')} / {String(STORIES.length).padStart(2, '0')}
        </span>
      </div>
    </header>
  )
}

function StoryShell({ index, periodLabel, username, children }) {
  const story = STORIES[index]
  return (
    <article
      className="relative flex h-full w-full flex-col overflow-hidden select-none"
      style={{
        width: 1080,
        height: 1920,
        boxSizing: 'border-box',
        padding: '88px 88px 76px',
        background: PALETTE.bg,
        color: PALETTE.ink,
        fontFamily: '"Geist Sans", system-ui, sans-serif',
      }}
      aria-label={`LevelGit Wrapped ${story.label} for @${username}`}
    >
      <div className="pointer-events-none absolute -right-[390px] top-[300px] h-[850px] w-[850px] rounded-full border" style={{ borderColor: PALETTE.border }} />
      <div className="pointer-events-none absolute -right-[280px] top-[410px] h-[620px] w-[620px] rounded-full border" style={{ borderColor: PALETTE.border }} />
      <div className="relative z-10 flex h-full flex-col">
        <BrandHeader index={index} />
        {children}
        <footer className="mt-auto flex items-end justify-between border-t pt-6" style={{ borderColor: PALETTE.border }}>
          <div>
            <p className="text-[20px] font-semibold">Wrapped · {periodLabel}</p>
            <p className="mt-1 text-[18px]" style={{ color: PALETTE.muted }}>@{username}</p>
          </div>
          <p className="text-[18px] font-medium" style={{ color: PALETTE.muted }}>levelgit.vercel.app</p>
        </footer>
      </div>
    </article>
  )
}

function SectionLabel({ children }) {
  return (
    <p className="text-[22px] font-semibold" style={{ color: PALETTE.accent }}>
      {children}
    </p>
  )
}

function StatCard({ label, value, note, tone = 'ink' }) {
  const dark = tone === 'ink'
  return (
    <div
      className="rounded-[28px] p-8"
      style={{
        background: dark ? PALETTE.ink : PALETTE.surface,
        color: dark ? PALETTE.bg : PALETTE.ink,
        border: dark ? 'none' : `1px solid ${PALETTE.border}`,
      }}
    >
      <p className="text-[20px] font-medium" style={{ color: dark ? 'rgba(246,245,241,.68)' : PALETTE.muted }}>{label}</p>
      <p className="mt-5 text-[76px] font-semibold leading-none tracking-[-0.06em] tabular-nums">{value}</p>
      {note && <p className="mt-4 text-[20px]" style={{ color: dark ? 'rgba(246,245,241,.68)' : PALETTE.muted }}>{note}</p>}
    </div>
  )
}

function ActivityHeatmap({ summary }) {
  const days = summary.period === 'week' ? 7 : 30
  const dates = Array.from({ length: days }, (_, index) =>
    addDaysToKey(summary.endKey, -(days - 1 - index)),
  )
  return (
    <div className="mt-12 rounded-[28px] border p-7" style={{ borderColor: PALETTE.border, background: PALETTE.surface }}>
      <div className="grid grid-cols-7 gap-3">
        {dates.map((date) => {
          const count = Number(summary.byDate?.[date]?.heat) || 0
          const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : count <= 7 ? 3 : 4
          return <span key={date} title={date} className="aspect-square rounded-[8px]" style={{ background: PALETTE.heat[level] }} />
        })}
      </div>
      <div className="mt-5 flex items-center justify-between text-[18px]" style={{ color: PALETTE.muted }}>
        <span>{formatPeriodDate(summary.startKey)}</span>
        <span>{formatPeriodDate(summary.endKey)}</span>
      </div>
    </div>
  )
}

function GrowthBars({ skills }) {
  const topSkills = skills.slice(0, 3)
  const maxXp = Math.max(1, ...topSkills.map((skill) => skill.xp))
  if (!topSkills.length) {
    return (
      <p className="mt-8 rounded-[20px] p-6 text-[24px] leading-relaxed" style={{ background: PALETTE.inset, color: PALETTE.muted }}>
        Your next commit will start building this story.
      </p>
    )
  }
  return (
    <div className="mt-8 space-y-7">
      {topSkills.map((skill, index) => (
        <div key={skill.id || skill.name}>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <span className="text-[26px] font-semibold">{skill.name}</span>
            <span className="text-[20px] tabular-nums" style={{ color: PALETTE.muted }}>{skill.xp} XP</span>
          </div>
          <div className="h-[15px] overflow-hidden rounded-full" style={{ background: PALETTE.inset }}>
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(5, (skill.xp / maxXp) * 100)}%`,
                background: [PALETTE.accent, PALETTE.moss, PALETTE.indigo][index],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

const WrappedPoster = forwardRef(function WrappedPoster({ username, displayName, summary, storyIndex = 0 }, ref) {
  const index = Math.min(STORIES.length - 1, Math.max(0, storyIndex))
  const name = displayName || `@${username}`
  const periodLabel = summary.periodLabel || 'Period'
  const periodName = periodLabel.toLowerCase()
  const xpValue = summary.xpLabel || '0'
  const topSkills = summary.topSkills || []

  return (
    <div ref={ref} className="h-full w-full">
      <StoryShell index={index} periodLabel={periodLabel} username={username}>
        {index === 0 && (
          <section className="mt-16 flex flex-1 flex-col">
            <SectionLabel>{periodLabel} recap</SectionLabel>
            <h1 className="mt-8 max-w-[820px] text-[104px] font-semibold leading-[0.94] tracking-[-0.07em]">
              Your work,<br />in progress<span style={{ color: PALETTE.accent }}>.</span>
            </h1>
            <p className="mt-8 max-w-[760px] text-[32px] leading-[1.35]" style={{ color: PALETTE.muted }}>
              {name} kept turning ideas into real work.
            </p>
            <div className="mt-12 flex items-center gap-5 rounded-[30px] p-8" style={{ background: PALETTE.accentSoft }}>
              <div className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-full" style={{ background: PALETTE.accent, color: '#FFFFFF' }}>
                <span className="text-[38px] font-semibold">+</span>
              </div>
              <div>
                <p className="text-[24px] font-semibold">One commit at a time</p>
                <p className="mt-1 text-[20px]" style={{ color: PALETTE.muted }}>A record of what you learned and built.</p>
              </div>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-5">
              <StatCard label="Commits" value={summary.commitCount ?? 0} note="recorded this period" />
              <StatCard label="XP earned" value={xpValue} note={`from this ${periodName}`} tone="surface" />
            </div>
            <div className="mt-auto pt-12">
              <p className="text-[25px] font-medium" style={{ color: PALETTE.muted }}>Small steps, kept together.</p>
            </div>
          </section>
        )}

        {index === 1 && (
          <section className="mt-16 flex flex-1 flex-col">
            <SectionLabel>Showing up</SectionLabel>
            <h1 className="mt-8 max-w-[850px] text-[104px] font-semibold leading-[0.94] tracking-[-0.07em]">
              You made<br />the time<span style={{ color: PALETTE.accent }}>.</span>
            </h1>
            <div className="mt-10 flex items-end gap-5">
              <p className="text-[150px] font-semibold leading-[0.9] tracking-[-0.08em] tabular-nums" style={{ color: PALETTE.moss }}>
                {summary.activeDays ?? 0}
              </p>
              <p className="max-w-[360px] pb-4 text-[30px] leading-tight" style={{ color: PALETTE.muted }}>
                active days this {periodName}
              </p>
            </div>
            <ActivityHeatmap summary={summary} />
            <div className="mt-8 grid grid-cols-2 gap-5">
              <StatCard label="Current run" value={`${summary.momentum?.currentRunDays ?? 0} days`} note="and counting" tone="surface" />
              <StatCard label="GitHub activity" value={summary.githubCount ?? 0} note="contributions" tone="surface" />
            </div>
            <p className="mt-auto pt-10 text-[25px] leading-relaxed" style={{ color: PALETTE.muted }}>
              Every mark is a day you made room to build.
            </p>
          </section>
        )}

        {index === 2 && (
          <section className="mt-16 flex flex-1 flex-col">
            <SectionLabel>Learning and growth</SectionLabel>
            <h1 className="mt-8 text-[104px] font-semibold leading-[0.94] tracking-[-0.07em]">
              You grew<span style={{ color: PALETTE.accent }}>.</span>
            </h1>
            <p className="mt-12 text-[26px]" style={{ color: PALETTE.muted }}>XP earned this {periodName}</p>
            <p className="mt-2 text-[132px] font-semibold leading-none tracking-[-0.075em] tabular-nums">
              {xpValue}<span className="ml-4 text-[42px] tracking-normal" style={{ color: PALETTE.accent }}>XP</span>
            </p>
            <p className="mt-5 max-w-[760px] text-[26px] leading-relaxed" style={{ color: PALETTE.muted }}>
              Your learning is showing up in the skills you practice.
            </p>
            <div className="mt-12 rounded-[30px] border p-8" style={{ borderColor: PALETTE.border, background: PALETTE.surface }}>
              <div className="flex items-center justify-between">
                <p className="text-[24px] font-semibold">Skills in this period</p>
                <span className="rounded-full px-4 py-2 text-[18px] font-medium" style={{ background: PALETTE.mossSoft, color: PALETTE.moss }}>
                  {topSkills.length ? `Top ${Math.min(3, topSkills.length)}` : 'New skills'}
                </span>
              </div>
              <GrowthBars skills={topSkills} />
            </div>
            <div className="mt-auto pt-10">
              <p className="text-[30px] font-semibold">Practice compounds.</p>
              <p className="mt-2 text-[23px]" style={{ color: PALETTE.muted }}>Keep investing in your craft.</p>
            </div>
          </section>
        )}

        {index === 3 && (
          <section className="mt-16 flex flex-1 flex-col">
            <SectionLabel>Your momentum</SectionLabel>
            <h1 className="mt-8 max-w-[850px] text-[104px] font-semibold leading-[0.94] tracking-[-0.07em]">
              Keep<br />building<span style={{ color: PALETTE.accent }}>.</span>
            </h1>
            <p className="mt-12 text-[26px]" style={{ color: PALETTE.muted }}>{summary.timeLabel || 'Time logged'}</p>
            <p className="mt-2 text-[108px] font-semibold leading-none tracking-[-0.07em] tabular-nums">
              {summary.focusLabel || '0 min'}
            </p>
            <p className="mt-4 text-[26px]" style={{ color: PALETTE.muted }}>captured during this {periodName}.</p>
            <div className="mt-12 rounded-[30px] p-8" style={{ background: PALETTE.ink, color: PALETTE.bg }}>
              <p className="text-[22px] font-semibold" style={{ color: '#F4A38D' }}>The work adds up</p>
              <div className="mt-7 grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[64px] font-semibold leading-none tabular-nums">{summary.commitCount ?? 0}</p>
                  <p className="mt-2 text-[20px]" style={{ color: 'rgba(246,245,241,.68)' }}>commits recorded</p>
                </div>
                <div>
                  <p className="text-[64px] font-semibold leading-none tabular-nums">{summary.activeDays ?? 0}</p>
                  <p className="mt-2 text-[20px]" style={{ color: 'rgba(246,245,241,.68)' }}>active days</p>
                </div>
              </div>
            </div>
            <div className="mt-auto pt-12">
              <p className="text-[35px] font-semibold">On to the next level.</p>
              <p className="mt-3 text-[24px]" style={{ color: PALETTE.muted }}>Your next commit is another step forward.</p>
            </div>
          </section>
        )}
      </StoryShell>
    </div>
  )
})

export default WrappedPoster
