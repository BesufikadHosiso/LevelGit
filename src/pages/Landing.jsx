import { Link } from 'react-router-dom'
import {
  ArrowRight,
  GitCommitHorizontal,
  PenLine,
  Share2,
  TrendingUp,
} from 'lucide-react'
import Brand from '../components/layout/Brand'
import ThemeToggle from '../components/ui/ThemeToggle'
import Card from '../components/ui/Card'
import Pill from '../components/ui/Pill'
import { buttonClasses } from '../lib/buttonStyles'

const features = [
  {
    number: '01',
    icon: PenLine,
    title: 'Commit what you learned',
    description:
      'One insight, one thing you built, optional evidence. Every entry gets a short hash and a permanent place in your history.',
  },
  {
    number: '02',
    icon: TrendingUp,
    title: 'Keep momentum, not guilt',
    description:
      'Auto-imported GitHub activity fills the graph. Miss a day and a freeze covers it — your history and levels stay safe.',
  },
  {
    number: '03',
    icon: Share2,
    title: 'Share proof, not promises',
    description:
      'Skills level up from your real commits. Publish a profile and a weekly Wrapped card that shows how you actually grow.',
  },
]

const Landing = () => {
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Brand />
          <nav aria-label="Landing navigation" className="hidden items-center gap-6 md:flex">
            <a href="#idea" className="text-sm text-muted transition-colors hover:text-ink">
              The idea
            </a>
            <a href="#proof" className="text-sm text-muted transition-colors hover:text-ink">
              Proof
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle className="h-9 w-9" />
            <Link
              to="/login"
              className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'hidden sm:inline-flex' })}
            >
              Sign in
            </Link>
            <Link to="/today" className={buttonClasses({ size: 'sm' })}>
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-border bg-graph-paper">
          <div className="container-page grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
            <div className="animate-fade-rise">
              <p className="label-mono inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Version control your growth
              </p>
              <h1 className="mt-5 font-display text-5xl leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-7xl">
                Git tracks your code.
                <br />
                <span className="text-accent italic">LevelGit tracks the developer.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                A public learning journal for developers. Commit what you learned, attach proof,
                let your skills level up, and share progress that actually means something.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/today" className={buttonClasses({ size: 'lg' })}>
                  Start your first commit
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/u/demo"
                  className={buttonClasses({ variant: 'secondary', size: 'lg' })}
                >
                  See a public profile
                </Link>
              </div>
              <p className="label-mono mt-6">Free · No paywall · Public only when you choose</p>
            </div>

            <div className="relative animate-fade-rise [animation-delay:120ms]">
              <div className="relative mx-auto max-w-md">
                <Card className="relative shadow-popover">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-muted">
                      <GitCommitHorizontal className="h-4 w-4 text-accent" aria-hidden="true" />
                      commit a3f9c2
                    </span>
                    <span className="label-mono">today</span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold tracking-tight text-ink">
                    Understood how useEffect cleanup actually works
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Built a tiny subscription demo to watch cleanup run on unmount — finally clicked
                    why the cleanup returns a function.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    <Pill>react</Pill>
                    <Pill>hooks</Pill>
                    <Pill selected>25 min</Pill>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                    <span className="label-mono">Evidence attached</span>
                    <span className="truncate font-mono text-xs text-indigo">
                      github.com/…/commit/8c1
                    </span>
                  </div>
                </Card>
                <span className="absolute -top-3 -right-3 inline-flex -rotate-2 items-center rounded-input border-2 border-accent bg-surface px-3 py-1 font-mono text-[11px] font-medium tracking-[0.12em] text-accent uppercase shadow-card animate-stamp">
                  Committed
                </span>
              </div>
            </div>
          </div>
        </section>

        <section id="idea" className="border-b border-border">
          <div className="container-page py-16 sm:py-20 lg:py-24">
            <div className="max-w-2xl">
              <p className="label-mono">How it works</p>
              <h2 className="mt-3 font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
                More than a habit tracker.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Habits reset. A history doesn&apos;t. LevelGit treats your learning like a codebase:
                versioned, reviewable, and yours to show.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon
                return (
                  <Card key={feature.number} className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="label-mono">{feature.number}</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-input border border-border bg-surface-2 text-accent">
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-ink">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted">{feature.description}</p>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        <section id="proof">
          <div className="container-page grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:py-24">
            <div className="max-w-xl">
              <p className="label-mono">Proof of progress</p>
              <h2 className="mt-3 font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
                Your growth, <span className="text-accent italic">in public.</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Turn weeks of commits into a profile you can link on your resume and a Wrapped card
                you actually want to share. No vanity metrics — just evidence of what you learned
                and shipped.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/u/demo"
                  className={buttonClasses({ variant: 'secondary', size: 'md' })}
                >
                  Open a demo profile
                </Link>
                <Link to="/wrapped" className={buttonClasses({ variant: 'ghost', size: 'md' })}>
                  Preview Wrapped
                </Link>
              </div>
            </div>

            <div className="mx-auto w-full max-w-sm">
              <Card className="relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="label-mono">Week 24 · Wrapped</span>
                  <span className="font-mono text-xs text-muted">@demo</span>
                </div>
                <h3 className="mt-6 font-display text-4xl leading-none tracking-tight text-ink">
                  Your week in commits
                </h3>
                <div className="mt-8 flex items-end gap-3">
                  <span className="font-mono text-7xl leading-none tracking-tighter text-ink">7</span>
                  <span className="pb-2 text-sm text-muted">commits</span>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5">
                  <div>
                    <p className="label-mono">Focus time</p>
                    <p className="mt-1 font-mono text-xl text-ink">3h 10m</p>
                  </div>
                  <div>
                    <p className="label-mono">Top skill</p>
                    <p className="mt-1 font-mono text-xl text-indigo">React</p>
                  </div>
                </div>
                <div className="mt-5 flex gap-1.5" aria-hidden="true">
                  {[1, 2, 3, 4, 1, 0, 3].map((level, index) => (
                    <span
                      key={index}
                      className="h-6 w-full rounded-[4px] border border-border"
                      style={{ backgroundColor: `var(--heat-${level})` }}
                    />
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-muted">LevelGit · v2 rebuild</p>
          <p className="text-xs text-muted">Version control your growth, in public.</p>
        </div>
      </footer>
    </div>
  )
}

export default Landing
