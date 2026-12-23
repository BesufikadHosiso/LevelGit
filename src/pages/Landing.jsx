import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Flame, GitCommitHorizontal, Snowflake, TrendingUp } from 'lucide-react'
import SkipLink from '../components/ui/SkipLink'
import { buttonClasses } from '../lib/buttonStyles'
import { usePageTitle } from '../lib/usePageTitle'
import LandingHeader from '../components/landing/LandingHeader'
import LandingFooter from '../components/landing/LandingFooter'
import Reveal from '../components/landing/Reveal'
import { usePrefersReducedMotion } from '../components/landing/useReveal'

const CHIPS = [
  {
    icon: GitCommitHorizontal,
    label: 'Learned useEffect cleanup',
    tone: 'text-moss bg-surface/90 border-border',
    iconClass: 'text-moss',
    pos: 'lg:left-[6%] lg:top-[16%]',
  },
  {
    icon: TrendingUp,
    label: 'React → Level 4',
    tone: 'text-indigo bg-surface/90 border-border',
    iconClass: 'text-indigo',
    pos: 'lg:right-[7%] lg:top-[28%]',
  },
  {
    icon: Snowflake,
    label: 'Freeze used',
    tone: 'text-amber bg-surface/90 border-border',
    iconClass: 'text-amber',
    pos: 'lg:left-[18%] lg:bottom-[14%]',
  },
]

const HOW = [
  {
    icon: Flame,
    name: 'Focus',
    text: 'Start a short session and give your learning one clear block of time.',
    color: 'text-accent bg-accent-soft',
  },
  {
    icon: GitCommitHorizontal,
    name: 'Commit',
    text: 'Write what you learned, what you built, and the evidence behind it.',
    color: 'text-moss bg-moss-soft',
  },
  {
    icon: TrendingUp,
    name: 'Level up',
    text: 'Tags turn commits into skill progress you can actually see.',
    color: 'text-indigo bg-indigo-soft',
  },
]

const FEATURES = [
  {
    title: 'GitHub activity',
    text: 'Bring your GitHub contributions into the same picture as your learning commits.',
    size: 'lg:col-span-7',
  },
  {
    title: 'Momentum freezes',
    text: 'Miss a day and a freeze can protect momentum. No reset to zero.',
    size: 'lg:col-span-5',
  },
  {
    title: 'Skill levels',
    text: 'Every tagged commit adds XP, so progress comes from real work.',
    size: 'lg:col-span-5',
  },
  {
    title: 'Learning paths',
    text: 'Break a goal into milestones and check them off as you learn.',
    size: 'lg:col-span-7',
  },
  {
    title: 'Weekly Wrapped',
    text: 'See a recap of commits, focus time, and top skills. Save it as an image or share a link.',
    size: 'lg:col-span-7',
  },
  {
    title: 'README widget',
    text: 'Embed a live LevelGit badge in your GitHub README.',
    size: 'lg:col-span-5',
  },
]

const Landing = () => {
  usePageTitle('LevelGit — Version control your growth')
  const reduced = usePrefersReducedMotion()
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const enter = (delay) => ({
    opacity: reduced || entered ? 1 : 0,
    transform: reduced || entered ? 'none' : 'translateY(12px)',
    transition: reduced
      ? 'none'
      : `opacity 600ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms, transform 600ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms`,
  })

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <SkipLink targetId="main-content" />
      <LandingHeader />

      <main id="main-content">
        <section id="hero" className="scroll-mt-[4.5rem] overflow-clip">
          <div className="container-page flex min-h-[calc(100svh-4.5rem)] flex-col justify-center py-12 sm:py-16 lg:py-20">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-sm font-medium text-muted sm:text-base" style={enter(0)}>
                A learning journal for developers
              </p>
              <h1 className="mt-5 font-display text-display font-semibold text-ink" style={enter(80)}>
                Version control your growth.
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl" style={enter(160)}>
                LevelGit is a learning journal that works like a codebase. Turn what you learn into
                commits with real evidence, and watch your skills level up.
              </p>
              <div className="mx-auto mt-8 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center" style={enter(240)}>
                <Link to="/today" className={buttonClasses({ size: 'lg', className: 'w-full rounded-full sm:w-auto sm:min-w-44' })}>
                  Start committing
                </Link>
                <a href="#features" className={buttonClasses({ variant: 'secondary', size: 'lg', className: 'w-full rounded-full sm:w-auto sm:min-w-44' })}>
                  Explore features
                </a>
              </div>
              <p className="mt-5 text-sm text-muted" style={enter(320)}>
                Free to use. Private by default. Public only when you choose.
              </p>
            </div>

            <div className="relative mx-auto mt-12 w-full max-w-5xl sm:mt-16" style={enter(380)}>
              <div
                className="relative w-full overflow-hidden rounded-[28px] border border-border px-5 py-10 sm:px-10 sm:py-14 lg:min-h-[24rem]"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 60% at 15% 20%, var(--accent-soft), transparent 70%), radial-gradient(ellipse 60% 55% at 80% 30%, var(--indigo-soft), transparent 70%), radial-gradient(ellipse 55% 60% at 50% 85%, var(--moss-soft), transparent 70%), var(--surface)',
                }}
              >
                <div className="mx-auto max-w-md text-center lg:absolute lg:left-1/2 lg:top-1/2 lg:w-full lg:-translate-x-1/2 lg:-translate-y-1/2">
                  <p className="text-sm font-medium text-muted">Your growth, recorded</p>
                  <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                    One commit at a time.
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-muted">
                    Focus. Commit. Level up.
                  </p>
                </div>

                <div className="mt-8 flex flex-col items-center gap-6 sm:gap-8 lg:mt-0 lg:absolute lg:inset-0">
                  {CHIPS.map((chip, index) => {
                    const Icon = chip.icon
                    const shown = reduced || entered
                    return (
                      <div
                        key={chip.label}
                        className={`w-full max-w-xs sm:w-auto sm:max-w-none lg:absolute ${chip.pos}`}
                        style={{
                          opacity: shown ? 1 : 0,
                          transform: shown ? 'none' : 'translateY(12px)',
                          transition: reduced
                            ? 'none'
                            : `opacity 600ms cubic-bezier(0.2,0.8,0.2,1) ${460 + index * 100}ms, transform 600ms cubic-bezier(0.2,0.8,0.2,1) ${460 + index * 100}ms`,
                        }}
                      >
                        <div
                          className={`inline-flex w-full items-center gap-3 rounded-full border px-4 py-3 shadow-card backdrop-blur-sm ${chip.tone} ${shown && !reduced ? 'motion-safe:animate-[float-gentle_5s_ease-in-out_infinite]' : ''}`}
                          style={shown && !reduced ? { animationDelay: `${index * 450}ms` } : undefined}
                        >
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 ${chip.iconClass}`}>
                            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 font-mono text-[13px] text-ink sm:text-sm">{chip.label}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-[4.5rem] border-t border-border bg-surface" aria-labelledby="how-heading">
          <div className="container-page flex min-h-[calc(100svh-4.5rem)] flex-col justify-center py-12 sm:py-16">
            <div className="mx-auto max-w-2xl text-center">
              <Reveal><p className="text-sm font-medium text-muted">How it works</p></Reveal>
              <Reveal delay={80}><h2 id="how-heading" className="mt-4 text-headline font-semibold tracking-tight text-ink">Make learning visible.</h2></Reveal>
              <Reveal delay={160}><p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">A simple loop that turns effort into proof.</p></Reveal>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {HOW.map((item, index) => {
                const Icon = item.icon
                const base = index * 80
                return (
                  <Reveal key={item.name} delay={base} className="rounded-[24px] border border-border bg-bg p-7">
                    <Reveal delay={base + 80} y={10}>
                      <span className={`flex h-12 w-12 items-center justify-center rounded-[14px] ${item.color}`}>
                        <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    </Reveal>
                    <Reveal delay={base + 140} y={10}><p className="mt-5 text-sm font-medium text-muted">0{index + 1}</p></Reveal>
                    <Reveal delay={base + 200} y={10}><h3 className="mt-2 text-xl font-semibold tracking-tight text-ink">{item.name}</h3></Reveal>
                    <Reveal delay={base + 260} y={10}><p className="mt-3 text-base leading-relaxed text-muted">{item.text}</p></Reveal>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-[4.5rem] bg-bg" aria-labelledby="features-heading">
          <div className="container-page flex min-h-[calc(100svh-4.5rem)] flex-col justify-center py-12 sm:py-16">
            <div className="max-w-2xl">
              <Reveal><p className="text-sm font-medium text-muted">Features</p></Reveal>
              <Reveal delay={80}><h2 id="features-heading" className="mt-4 text-headline font-semibold tracking-tight text-ink">Everything you need. Nothing you don’t.</h2></Reveal>
              <Reveal delay={160}><p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">Built for real learning, not streak theater.</p></Reveal>
            </div>

            <div className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-12">
              {FEATURES.map((feature, index) => {
                const base = (index % 2) * 80
                return (
                  <Reveal key={feature.title} delay={base} className={`rounded-[24px] border border-border bg-surface p-7 ${feature.size}`}>
                    <Reveal delay={base + 80} y={10}><h3 className="text-xl font-semibold tracking-tight text-ink">{feature.title}</h3></Reveal>
                    <Reveal delay={base + 160} y={10}><p className="mt-3 max-w-lg text-base leading-relaxed text-muted">{feature.text}</p></Reveal>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        <section id="start" className="scroll-mt-[4.5rem] border-t border-border bg-surface">
          <div className="container-page flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center py-12 text-center sm:py-16">
            <Reveal><p className="text-sm font-medium text-muted">Start here</p></Reveal>
            <Reveal delay={80}><h2 className="mx-auto mt-4 max-w-2xl font-display text-headline font-semibold text-ink">Start with one commit.</h2></Reveal>
            <Reveal delay={160}><p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">Your journal is private by default and public only when you choose.</p></Reveal>
            <Reveal delay={240} className="mx-auto mt-8 w-full max-w-xs">
              <Link to="/today" className={buttonClasses({ size: 'lg', className: 'w-full rounded-full' })}>
                Start committing
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}

export default Landing
