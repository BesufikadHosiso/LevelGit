import { Check, Download, Flame, GitBranch, Link2, Share2, Snowflake } from 'lucide-react'
import Reveal from './Reveal'
import { usePrefersReducedMotion, useReveal } from './useReveal'

const HEAT = [0,1,2,1,0,2,3, 1,2,0,3,2,1,0, 2,3,4,2,3,1,2, 0,1,2,1,3,2,0, 1,0,2,3,2,4,2]
const HEAT_CLASSES = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']

function HeatmapTile() {
  const [ref, visible] = useReveal(0.25)
  const reduced = usePrefersReducedMotion()
  const show = reduced || visible
  return (
    <div ref={ref}>
      <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
        {HEAT.map((level, i) => (
          <span
            key={i}
            className={`h-4 w-full rounded-[4px] ${HEAT_CLASSES[level]}`}
            style={{
              opacity: show ? 1 : 0,
              transform: show ? 'scale(1)' : 'scale(0.6)',
              transition: reduced ? 'none' : `opacity 300ms cubic-bezier(0.2,0.8,0.2,1) ${i * 12}ms, transform 300ms cubic-bezier(0.2,0.8,0.2,1) ${i * 12}ms`,
            }}
          />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted">
        <span>Sample: commits + GitHub activity</span>
        <span className="inline-flex items-center gap-1.5">
          <span>Less</span>
          {HEAT_CLASSES.map((c) => <span key={c} className={`h-2.5 w-2.5 rounded-[3px] ${c}`} />)}
          <span>More</span>
        </span>
      </div>
    </div>
  )
}

function MomentumTile() {
  const days = [
    { label: 'Mon', state: 'active' },
    { label: 'Tue', state: 'active' },
    { label: 'Wed', state: 'freeze' },
    { label: 'Thu', state: 'active' },
    { label: 'Fri', state: 'active' },
    { label: 'Sat', state: 'active' },
    { label: 'Sun', state: 'today' },
  ]
  return (
    <div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => (
          <div key={day.label} className="text-center">
            <div
              className={[
                'mx-auto flex h-10 w-10 items-center justify-center rounded-full border text-xs font-medium',
                day.state === 'active' ? 'border-moss/30 bg-moss-soft text-moss' : '',
                day.state === 'freeze' ? 'border-amber/30 bg-amber-soft text-amber' : '',
                day.state === 'today' ? 'border-accent bg-accent-soft text-accent' : '',
              ].join(' ')}
            >
              {day.state === 'active' && <Check className="h-4 w-4" aria-hidden="true" />}
              {day.state === 'freeze' && <Snowflake className="h-4 w-4" aria-hidden="true" />}
              {day.state === 'today' && <Flame className="h-4 w-4" aria-hidden="true" />}
            </div>
            <p className="mt-2 text-[11px] text-muted">{day.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-moss" />Active</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber" />Freeze used</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" />Today</span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">2 freezes left. A missed day pauses momentum — it never resets your history.</p>
    </div>
  )
}

function SkillsTile() {
  const [ref, visible] = useReveal(0.25)
  const reduced = usePrefersReducedMotion()
  const show = reduced || visible
  const skills = [
    { name: 'React', level: 4, xp: 320, width: 80 },
    { name: 'TypeScript', level: 3, xp: 210, width: 58 },
    { name: 'System design', level: 2, xp: 120, width: 38 },
  ]
  return (
    <div ref={ref} className="space-y-4">
      {skills.map((skill) => (
        <div key={skill.name}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium text-ink">{skill.name}</span>
            <span className="font-mono text-xs text-muted">Lv {skill.level} · {skill.xp} XP</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div
              className="h-full rounded-full bg-indigo"
              style={{
                width: show ? `${skill.width}%` : '0%',
                transition: reduced ? 'none' : 'width 700ms cubic-bezier(0.2,0.8,0.2,1) 120ms',
              }}
            />
          </div>
        </div>
      ))}
      <p className="pt-1 text-xs text-muted">Sample. Levels come from tagged commits, not self-ratings.</p>
    </div>
  )
}

function PathTile() {
  const items = [
    { label: 'Learn React fundamentals', done: true },
    { label: 'Build a small project', done: true },
    { label: 'Understand hooks deeply', done: false, active: true },
    { label: 'Ship a deployed app', done: false },
  ]
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink">Frontend path</p>
        <p className="font-mono text-xs text-muted">2 / 4</p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        <div className="h-full w-1/2 rounded-full bg-accent" />
      </div>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item.label} className="flex items-start gap-3 text-sm">
            <span
              className={[
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                item.done ? 'border-moss/30 bg-moss-soft text-moss' : 'border-border bg-surface text-muted',
                item.active ? 'border-accent/40' : '',
              ].join(' ')}
              aria-hidden="true"
            >
              {item.done ? <Check className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </span>
            <span className={item.done ? 'text-muted' : 'text-ink'}>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function WrappedTile() {
  return (
    <div className="rounded-[16px] border border-border bg-bg p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-xl font-semibold tracking-tight text-ink">Weekly Wrapped</p>
          <p className="mt-1 text-xs text-muted">Sample recap</p>
        </div>
        <span className="rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[11px] text-muted">week</span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {[
          { label: 'Commits', value: '7' },
          { label: 'Focus', value: '5h' },
          { label: 'Top skill', value: 'React' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[12px] bg-surface px-3 py-3">
            <p className="text-[11px] text-muted">{stat.label}</p>
            <p className="mt-1 font-mono text-base text-ink">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <span className="inline-flex min-h-10 items-center gap-2 rounded-input border border-border-strong bg-surface px-3 text-sm font-medium text-ink">
          <Download className="h-4 w-4" aria-hidden="true" /> Download PNG
        </span>
        <span className="inline-flex min-h-10 items-center gap-2 rounded-input border border-border bg-surface px-3 text-sm font-medium text-muted">
          <Share2 className="h-4 w-4" aria-hidden="true" /> Share link
        </span>
      </div>
    </div>
  )
}

function WidgetTile() {
  return (
    <div className="rounded-[16px] border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-muted" aria-hidden="true" />
          <p className="font-mono text-xs text-muted">README badge</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-2 py-0.5 text-[11px] font-medium text-moss">
          <span className="h-1.5 w-1.5 rounded-full bg-moss" />
          Public
        </span>
      </div>
      <p className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink">Maya Okafor</p>
      <p className="mt-1 font-mono text-xs text-muted">levelgit.vercel.app/u/maya</p>
      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4">
        {[
          { label: 'Commits', value: '38' },
          { label: 'Momentum', value: '6d' },
          { label: 'Top skill', value: 'React' },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-[11px] text-muted">{s.label}</p>
            <p className="mt-1 font-mono text-sm text-ink">{s.value}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] text-indigo">
        <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> embeddable SVG for your README
      </p>
    </div>
  )
}

const FeatureCard = ({ title, description, children, className = '' }) => (
  <Reveal
    className={`group rounded-[20px] border border-border bg-surface p-6 transition-[transform,box-shadow,border-color] duration-200 ease-standard motion-safe:hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card sm:p-7 ${className}`}
  >
    <h3 className="text-xl font-semibold tracking-tight text-ink">{title}</h3>
    <p className="mt-2 max-w-md text-sm leading-relaxed text-muted sm:text-base">{description}</p>
    <div className="mt-6">{children}</div>
  </Reveal>
)

const FeatureGrid = () => {
  return (
    <section id="features" className="scroll-mt-24 bg-bg py-20 sm:py-24 lg:py-28" aria-labelledby="features-heading">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-medium text-muted">Everything in one place</p>
          <h2 id="features-heading" className="mt-4 text-headline font-semibold tracking-tight text-ink">
            Built for real learning, not streak theater.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Capture work, see momentum, grow skills, and share proof when you want to.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-12">
          <FeatureCard
            className="lg:col-span-7"
            title="GitHub activity, in the same picture"
            description="Your contribution graph combines journal commits and imported GitHub activity, so the record reflects real work."
          >
            <HeatmapTile />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-5"
            title="Momentum, without guilt"
            description="Miss a day and a freeze protects your momentum. No reset to zero, no shame spiral."
          >
            <MomentumTile />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-5"
            title="Skills that level up"
            description="Tag a commit and the right skill earns XP. Progress comes from evidence, not vibes."
          >
            <SkillsTile />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-7"
            title="Paths with real milestones"
            description="Break a goal into steps and check them off as you learn. Every step can point back to a commit."
          >
            <PathTile />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-7"
            title="Weekly Wrapped"
            description="Get a recap of commits, focus time, and top skills. Download it as a PNG or share a link."
          >
            <WrappedTile />
          </FeatureCard>

          <FeatureCard
            className="lg:col-span-5"
            title="A README widget"
            description="Embed a live SVG badge in your GitHub README. It shows your real LevelGit progress."
          >
            <WidgetTile />
          </FeatureCard>
        </div>
      </div>
    </section>
  )
}

export default FeatureGrid
