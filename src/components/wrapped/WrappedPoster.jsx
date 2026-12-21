import { forwardRef } from 'react'
import { addDaysToKey } from '../../lib/dates'

const HEAT_CLASSES = ['bg-[#1A1D24]', 'bg-[#1F5C3A]', 'bg-[#2E8B57]', 'bg-[#44C27A]', 'bg-[#7CFFB2]']

function heatLevel(count) {
  if (!count) return 0
  if (count <= 2) return 1
  if (count <= 4) return 2
  if (count <= 7) return 3
  return 4
}

function fitNumber(value) {
  const text = String(value ?? '')
  if (text.length > 6) return '96px'
  if (text.length > 4) return '112px'
  return '132px'
}

const WrappedPoster = forwardRef(function WrappedPoster({ username, displayName, summary }, ref) {
  const days = summary.period === 'week' ? 7 : 30
  const heatDays = Array.from({ length: days }, (_, index) => addDaysToKey(summary.endKey, -(days - 1 - index)))
  const topSkill = summary.topSkills?.[0]?.name || 'Building momentum'
  const persona = summary.commitCount >= 20 ? 'Shipping Machine' : summary.commitCount >= 8 ? 'Consistent Builder' : 'Focused Learner'
  const name = displayName || `@${username}`
  const xpValue = String(summary.xpLabel || '0').replace(/\s*XP$/i, '')
  const xpFontSize = fitNumber(xpValue)

  return (
    <article
      ref={ref}
      className="relative overflow-hidden bg-[#0B0D12] text-[#F5F5F3] select-none"
      style={{ width: 1080, height: 1920, boxSizing: 'border-box', fontFamily: '"Geist Sans", system-ui, sans-serif', backgroundColor: '#0B0D12' }}
      aria-label={`LevelGit ${summary.periodLabel.toLowerCase()} recap for @${username}`}
    >
      {/* Background layers */}
      <div className="absolute inset-0 bg-[#0B0D12]" />
      <div className="absolute -top-24 -right-24 h-[720px] w-[720px] rounded-full" style={{ background: 'radial-gradient(circle at center, rgba(124,140,255,0.45) 0%, rgba(124,140,255,0.0) 68%)' }} />
      <div className="absolute top-[520px] -left-32 h-[640px] w-[640px] rounded-full" style={{ background: 'radial-gradient(circle at center, rgba(62,207,142,0.28) 0%, rgba(62,207,142,0.0) 70%)' }} />
      <div className="absolute bottom-[260px] right-[-80px] h-[560px] w-[560px] rounded-full" style={{ background: 'radial-gradient(circle at center, rgba(255,107,66,0.28) 0%, rgba(255,107,66,0.0) 72%)' }} />
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=%270 0 200 200%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves=%274%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")',
        }}
      />
      <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)', backgroundSize: '72px 72px' }} />
      <div className="absolute inset-0 border border-white/10" />

      {/* Safe-zone content (1080x1920, 120px top/bottom, 80px sides) */}
      <div className="relative flex h-full flex-col overflow-hidden" style={{ padding: '120px 80px', boxSizing: 'border-box' }}>
        {/* Header */}
        <header className="flex items-start justify-between gap-8 shrink-0">
          <div className="flex items-center gap-5 min-w-0">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 7L3 12l4 5" stroke="#F5F5F3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M17 7l4 5-4 5" stroke="#F5F5F3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13 5l-2 14" stroke="#7CFFB2" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-[28px] font-semibold tracking-tight text-white">LevelGit</p>
              <p className="mt-1 truncate text-[20px] text-white/55" style={{ fontFamily: '"Geist Mono", ui-monospace, monospace' }}>
                U/{username}
              </p>
            </div>
          </div>
          <div className="shrink-0 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-[20px] font-medium tracking-wide text-white/80 backdrop-blur-sm">
            {summary.periodLabel} Recap
          </div>
        </header>

        {/* Hero */}
        <section className="mt-12 shrink-0">
          <p className="text-[20px] font-medium uppercase tracking-[0.24em] text-[#7CFFB2]">Developer productivity recap</p>
          <div className="mt-5 flex items-end justify-between gap-8">
            <h1
              className="max-w-[720px] text-[100px] font-semibold leading-[0.92] text-white"
              style={{ letterSpacing: '-0.045em', fontFamily: '"Inter Tight", "Geist Sans", system-ui, sans-serif' }}
            >
              Built.
              <br />
              Learned.
              <br />
              <span className="text-white/45">Shipped.</span>
            </h1>
            <div className="w-[220px] shrink-0 rounded-[28px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
              <p className="text-[14px] uppercase tracking-[0.18em] text-white/45">Streak</p>
              <p className="mt-3 text-[60px] font-semibold leading-none text-[#FFB08F]" style={{ fontFamily: '"Geist Mono", ui-monospace, monospace' }}>
                {summary.momentum?.currentRunDays ?? 0}
                <span className="text-[26px] text-white/45">d</span>
              </p>
              <p className="mt-3 text-[18px] text-white/55">days in motion</p>
            </div>
          </div>
          <p className="mt-6 max-w-[760px] text-[28px] leading-[1.35] text-white/68">
            <span className="text-white/88">{name}</span> turned focused coding time into real progress this {summary.periodLabel.toLowerCase()}.
          </p>

          <div className="mt-7 inline-flex max-w-full items-center gap-4 rounded-full border border-[#7CFFB2]/25 bg-[#7CFFB2]/10 px-7 py-4">
            <span className="h-3 w-3 shrink-0 rounded-full bg-[#7CFFB2]" />
            <span className="whitespace-nowrap text-[22px] font-medium text-[#D9FFE9]">{persona}</span>
            <span className="text-white/30">•</span>
            <span className="min-w-0 truncate text-[22px] text-white/75">Top skill: {topSkill}</span>
          </div>
        </section>

        {/* Developer visual + hero stat */}
        <section className="mt-10 grid grid-cols-[1.12fr_0.88fr] gap-6 items-stretch shrink-0">
          <div className="relative overflow-hidden rounded-[36px] border border-white/10 bg-white/[0.04] p-8 backdrop-blur-sm">
            <div className="absolute top-0 right-0 h-56 w-56 rounded-full bg-[#7CFFB2]/10 blur-2xl" />
            <div className="flex items-center justify-between gap-4">
              <p className="text-[18px] uppercase tracking-[0.2em] text-white/45">Code in motion</p>
              <p className="text-[18px] text-white/45" style={{ fontFamily: '"Geist Mono", ui-monospace, monospace' }}>
                {summary.activeDays} active days
              </p>
            </div>

            {/* Developer workspace illustration (inline SVG: no external image/CORS risk) */}
            <div className="mt-7 rounded-[28px] border border-white/10 bg-[#0F131A] p-6">
              <div className="flex items-center gap-2 border-b border-white/10 pb-5">
                <span className="h-3.5 w-3.5 rounded-full bg-[#FF6B5E]" />
                <span className="h-3.5 w-3.5 rounded-full bg-[#F5C26B]" />
                <span className="h-3.5 w-3.5 rounded-full bg-[#56D68A]" />
                <span className="ml-4 truncate text-[18px] text-white/35" style={{ fontFamily: '"Geist Mono", ui-monospace, monospace' }}>
                  ~/build/log — shipping this {summary.periodLabel.toLowerCase()}
                </span>
              </div>
              <svg viewBox="0 0 760 280" className="mt-6 h-[230px] w-full" aria-hidden="true">
                <defs>
                  <linearGradient id="barG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7CFFB2" />
                    <stop offset="100%" stopColor="#2E8B57" />
                  </linearGradient>
                </defs>
                <rect x="0" y="18" width="260" height="14" rx="7" fill="rgba(255,255,255,0.16)" />
                <rect x="0" y="48" width="180" height="14" rx="7" fill="rgba(124,140,255,0.55)" />
                <rect x="0" y="78" width="220" height="14" rx="7" fill="rgba(255,255,255,0.12)" />
                <rect x="0" y="108" width="140" height="14" rx="7" fill="rgba(255,107,66,0.55)" />
                <rect x="0" y="138" width="200" height="14" rx="7" fill="rgba(255,255,255,0.12)" />
                <rect x="0" y="178" width="120" height="14" rx="7" fill="rgba(255,255,255,0.10)" />
                <rect x="0" y="208" width="240" height="14" rx="7" fill="rgba(62,207,142,0.35)" />
                <rect x="0" y="238" width="160" height="14" rx="7" fill="rgba(255,255,255,0.10)" />
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
                  const h = [60, 105, 80, 150, 115, 190, 145, 220, 170, 135, 200, 235][i]
                  return (
                    <g key={i}>
                      <rect x={360 + i * 33} y={270 - h} width="18" height={h} rx="9" fill="rgba(255,255,255,0.07)" />
                      <rect x={360 + i * 33} y={270 - h} width="18" height={Math.max(24, h * 0.72)} rx="9" fill="url(#barG)" />
                    </g>
                  )
                })}
                <path d="M360 232 C430 205, 470 112, 540 128 C610 146, 660 66, 740 38" stroke="#7CFFB2" strokeWidth="4" fill="none" strokeLinecap="round" />
                <circle cx="740" cy="38" r="7" fill="#7CFFB2" />
              </svg>
            </div>

            <p className="mt-6 text-[24px] leading-[1.4] text-white/62">
              Small commits. Real evidence. Momentum that compounds.
            </p>
          </div>

          <div className="flex flex-col justify-between overflow-hidden rounded-[36px] border border-white/10 bg-[linear-gradient(180deg,rgba(124,140,255,0.22),rgba(255,255,255,0.04))] p-8 backdrop-blur-sm">
            <div className="min-w-0">
              <p className="text-[18px] uppercase tracking-[0.2em] text-white/55">Total XP earned</p>
              <p className="mt-5 whitespace-nowrap font-semibold leading-none tracking-[-0.06em] text-white" style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: xpFontSize }}>
                {xpValue}
              </p>
              <p className="mt-4 text-[28px] text-white/60">from real work</p>
            </div>
            <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 px-5 py-5">
              <p className="text-[16px] uppercase tracking-[0.16em] text-white/45">Focus time</p>
              <p className="mt-2 text-[44px] font-semibold leading-none text-white" style={{ fontFamily: '"Geist Mono", ui-monospace, monospace' }}>
                {summary.focusLabel}
              </p>
              <p className="mt-3 text-[18px] text-white/45">deep work, logged honestly</p>
            </div>
          </div>
        </section>

        {/* Bento stats */}
        <section className="mt-6 grid grid-cols-2 gap-5 shrink-0">
          {[
            { label: 'Commits shipped', value: summary.commitCount, tone: 'text-white' },
            { label: 'Active days', value: summary.activeDays, tone: 'text-[#7CFFB2]' },
            { label: 'Focus / commit time', value: summary.focusLabel, tone: 'text-[#FFD7A8]', small: true },
            { label: 'Top skill', value: topSkill, tone: 'text-[#B9C3FF]', small: true },
          ].map((stat) => (
            <div key={stat.label} className="min-w-0 overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm">
              <p className="text-[18px] uppercase tracking-[0.18em] text-white/45">{stat.label}</p>
              <p
                className={`mt-4 font-semibold tracking-[-0.04em] ${stat.tone} ${stat.small ? 'text-[40px] leading-[1.1] [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden break-words' : 'text-[68px] leading-none'}`}
                style={{ fontFamily: stat.small ? '"Geist Sans", system-ui, sans-serif' : '"Geist Mono", ui-monospace, monospace' }}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Footer */}
        <footer className="mt-auto flex items-end justify-between gap-8 border-t border-white/10 pt-8">
          <div className="min-w-0">
            <p className="text-[16px] uppercase tracking-[0.2em] text-white/40">Commit activity</p>
            <div className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.ceil(heatDays.length / 7)}, 16px)`, gridTemplateRows: 'repeat(7, 16px)', gridAutoFlow: 'column' }}>
              {heatDays.map((dateKey) => (
                <span
                  key={dateKey}
                  className={`h-[16px] w-[16px] rounded-[4px] ${HEAT_CLASSES[heatLevel(summary.byDate[dateKey]?.heat ?? 0)]}`}
                />
              ))}
            </div>
            <p className="mt-4 text-[16px] text-white/35" style={{ fontFamily: '"Geist Mono", ui-monospace, monospace' }}>
              {summary.activeDays} active days • {summary.commitCount} commits
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[24px] font-medium text-white/80">levelgit.app</p>
            <p className="mt-2 text-[20px] text-white/40" style={{ fontFamily: '"Geist Mono", ui-monospace, monospace' }}>
              U/{username}
            </p>
          </div>
        </footer>
      </div>
    </article>
  )
})

export default WrappedPoster
