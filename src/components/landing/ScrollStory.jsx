import { useEffect, useRef, useState } from 'react'
import { Check, Flame, GitCommitHorizontal, Timer, TrendingUp } from 'lucide-react'
import Pill from '../ui/Pill'
import Reveal from './Reveal'
import { usePrefersReducedMotion } from './useReveal'

const STEPS = [
  {
    id: 'focus',
    icon: Timer,
    eyebrow: 'Step 1',
    title: 'Focus',
    description:
      'Start a 10, 25, or 50 minute session. The timer keeps counting, even if you switch tabs.',
  },
  {
    id: 'commit',
    icon: GitCommitHorizontal,
    eyebrow: 'Step 2',
    title: 'Commit',
    description:
      'When time is up, capture what you learned, what you built, and the evidence that proves it.',
  },
  {
    id: 'level',
    icon: TrendingUp,
    eyebrow: 'Step 3',
    title: 'Level up',
    description:
      'Tagged commits add XP to your skills. Momentum keeps your history safe when life happens.',
  },
]

const StepVisual = ({ active, reduced }) => {
  const common = 'absolute inset-0 transition-all duration-500 ease-standard'
  const state = (id) => ({
    opacity: active === id ? 1 : 0,
    transform: active === id ? 'translateY(0px) scale(1)' : 'translateY(10px) scale(0.985)',
    pointerEvents: active === id ? 'auto' : 'none',
  })

  return (
    <div className="relative min-h-[320px] sm:min-h-[380px]">
      <div className={common} style={reduced ? { opacity: active === 'focus' ? 1 : 0 } : state('focus')} aria-hidden={active !== 'focus'}>
        <div className="rounded-[20px] border border-border bg-surface p-6 shadow-card sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink">Focus session</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-2.5 py-1 text-xs font-medium text-amber">
              <span className="h-1.5 w-1.5 rounded-full bg-amber" />
              Medium energy
            </span>
          </div>
          <p className="mt-8 text-center font-mono text-6xl font-medium tracking-tight text-ink tabular-nums sm:text-7xl">
            24:18
          </p>
          <p className="mt-3 text-center text-sm text-muted">One clear block of work.</p>
          <div className="mt-8 h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full w-[18%] rounded-full bg-accent" />
          </div>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted">
            <Timer className="h-4 w-4" aria-hidden="true" />
            <span>25 minute session</span>
          </div>
        </div>
      </div>

      <div className={common} style={reduced ? { opacity: active === 'commit' ? 1 : 0 } : state('commit')} aria-hidden={active !== 'commit'}>
        <div className="rounded-[20px] border border-border bg-surface p-6 shadow-card sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-input bg-surface-2 text-ink">
                <GitCommitHorizontal className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="font-mono text-sm text-muted">commit b71e2d</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 text-xs font-medium text-moss">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Committed
            </span>
          </div>
          <p className="mt-6 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            Practiced SQL joins with a real dataset.
          </p>
          <div className="mt-5 space-y-3 border-t border-border pt-5">
            <div>
              <p className="text-sm font-medium text-muted">What I built</p>
              <p className="mt-1 text-sm leading-relaxed text-ink">A query notebook with three join patterns and notes.</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted">Evidence</p>
              <p className="mt-1 font-mono text-xs text-indigo break-all">github.com/maya/sql-lab</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
            <Pill>sql</Pill>
            <Pill>data</Pill>
          </div>
        </div>
      </div>

      <div className={common} style={reduced ? { opacity: active === 'level' ? 1 : 0 } : state('level')} aria-hidden={active !== 'level'}>
        <div className="rounded-[20px] border border-border bg-surface p-6 shadow-card sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink">Skill progress</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 text-xs font-medium text-moss">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              Momentum active
            </span>
          </div>
          <div className="mt-6 space-y-5">
            <div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-ink">React</span>
                <span className="font-mono text-xs text-muted">Lv 4 · 320 XP</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full w-[80%] rounded-full bg-indigo" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-ink">SQL</span>
                <span className="font-mono text-xs text-muted">Lv 2 · 120 XP</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full w-[45%] rounded-full bg-indigo" />
              </div>
            </div>
          </div>
          <div className="mt-6 rounded-[12px] bg-surface-2 p-4">
            <p className="text-sm font-medium text-ink">A missed day doesn’t erase you.</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">Freezes protect momentum. Your history and levels stay intact.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

const ScrollStory = () => {
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState('focus')
  const refs = useRef({})

  useEffect(() => {
    if (reduced) return undefined
    if (typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.dataset.step)
        })
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0 },
    )
    Object.values(refs.current).forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [reduced])


  return (
    <section id="story" className="scroll-mt-24 bg-surface-2/50 py-20 sm:py-24 lg:py-28" aria-labelledby="story-heading">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-medium text-muted">How it works</p>
          <h2 id="story-heading" className="mt-4 text-headline font-semibold tracking-tight text-ink">
            One session. One commit. Real progress.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            LevelGit turns a block of focus into proof you can keep.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="space-y-6 lg:space-y-10">
            {STEPS.map((step) => {
              const Icon = step.icon
              const isActive = active === step.id
              return (
                <div
                  key={step.id}
                  data-step={step.id}
                  ref={(el) => {
                    refs.current[step.id] = el
                  }}
                  className="rounded-[16px] border p-5 transition-colors duration-300 sm:p-6"
                  style={{
                    borderColor: isActive ? 'var(--border-strong)' : 'var(--border)',
                    backgroundColor: isActive ? 'var(--surface)' : 'transparent',
                  }}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input"
                      style={{
                        backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--surface-2)',
                        color: isActive ? 'var(--accent)' : 'var(--muted)',
                      }}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium tracking-wide text-muted uppercase">{step.eyebrow}</p>
                      <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink">{step.title}</h3>
                      <p className="mt-2 text-base leading-relaxed text-muted">{step.description}</p>
                    </div>
                  </div>
                  {/* Mobile: show visual inline for the active/each step on small screens */}
                  <div className="mt-5 lg:hidden">
                    {(reduced || isActive) && <StepVisual active={step.id} reduced={true} />}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-24">
              <StepVisual active={active} reduced={reduced} />
              <p className="mt-4 text-center text-sm text-muted">Sample flow.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ScrollStory
