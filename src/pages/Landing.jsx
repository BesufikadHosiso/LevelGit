import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  GitCommitHorizontal,
  Link2,
  ShieldCheck,
  Timer,
} from 'lucide-react'
import Brand from '../components/layout/Brand'
import Pill from '../components/ui/Pill'
import SkipLink from '../components/ui/SkipLink'
import HeatGrid from '../components/ui/HeatGrid'
import { buttonClasses } from '../lib/buttonStyles'
import { usePageTitle } from '../lib/usePageTitle'

const STEPS = [
  {
    icon: GitCommitHorizontal,
    title: 'Capture the insight',
    description:
      'Write down what clicked in one clear sentence. Add what you built and a link or note that proves it.',
  },
  {
    icon: Timer,
    title: 'Keep momentum',
    description:
      'Focus sessions become commits. Miss a day and a freeze protects your momentum instead of resetting it to zero.',
  },
  {
    icon: BadgeCheck,
    title: 'Share real proof',
    description:
      'Skills level up from tagged commits, and your public profile shows evidence instead of claims.',
  },
]

const SKILLS = [
  { name: 'React', level: 4, width: '80%' },
  { name: 'TypeScript', level: 3, width: '60%' },
  { name: 'System design', level: 2, width: '42%' },
]

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#profile', label: 'Public profile' },
  { href: '#privacy', label: 'Privacy' },
]

const Landing = () => {
  usePageTitle('LevelGit — Version control your growth')

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <SkipLink targetId="main-content" />

      <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Brand />
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-input px-3 text-sm text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link
              to="/login"
              data-touch-target
              className="inline-flex min-h-11 items-center rounded-input px-3 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
        <section className="border-b border-border">
          <div className="container-page pt-16 pb-14 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="font-display text-display font-semibold text-ink">Version control your growth.</h1>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                LevelGit is a learning journal that works like a codebase. Turn what you learn into
                commits with real evidence, and watch your skills level up.
              </p>

              <div className="mx-auto mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-2">
                <Link to="/today" className={buttonClasses({ size: 'lg', fullWidth: true })}>
                  Start your first commit
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  to="/u/demo"
                  className={buttonClasses({ variant: 'secondary', size: 'lg', fullWidth: true })}
                >
                  See a sample profile
                </Link>
              </div>

              <p className="mt-5 text-sm text-muted">
                Free to use. Private by default. Public only when you choose.
              </p>
            </div>

            <figure className="mx-auto mt-12 max-w-3xl sm:mt-16">
              <div className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-input bg-surface-2 text-ink">
                      <GitCommitHorizontal className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm text-muted">commit a3f9c2</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                      <Timer className="h-4 w-4" aria-hidden="true" />
                      25 min
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 text-xs font-medium text-moss">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Committed
                    </span>
                  </div>
                </div>

                <h2 className="mt-5 font-sans text-2xl leading-snug font-semibold tracking-tight text-ink sm:text-[1.75rem]">
                  Understood how useEffect cleanup actually works.
                </h2>

                <div className="mt-5 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-muted">What I built</p>
                    <p className="mt-1.5 text-base leading-relaxed text-ink">
                      A subscription demo that shows cleanup running on unmount, with a test to
                      prove it.
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-muted">Evidence</p>
                    <p className="mt-1.5 inline-flex min-w-0 max-w-full items-start gap-2 rounded-input border border-border bg-surface-2 px-3 py-2 font-mono text-xs leading-relaxed text-indigo">
                      <Link2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 break-all">github.com/maya/demos/pull/8</span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-5">
                  <Pill>react</Pill>
                  <Pill>hooks</Pill>
                </div>
              </div>
              <figcaption className="mt-4 text-center text-sm leading-relaxed text-muted">
                A commit in LevelGit: one insight, what you built, and evidence.
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-b border-border">
          <div className="container-page py-16 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-headline font-semibold text-ink">
                Built for how learning actually sticks.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                No streaks to babysit. No vanity metrics. A clear record of what you learned, how
                you proved it, and where to go next.
              </p>
            </div>

            <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8 lg:gap-12">
              {STEPS.map((step) => {
                const Icon = step.icon
                return (
                  <div key={step.title} className="min-w-0 border-t border-border pt-6">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-input bg-accent-soft text-accent">
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold tracking-tight text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-muted">
                      {step.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section id="profile" className="scroll-mt-20 border-b border-border">
          <div className="container-page grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-24">
            <div className="min-w-0">
              <h2 className="text-headline font-semibold text-ink">Your progress, with receipts.</h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                When you&apos;re ready, publish your journal at{' '}
                <span className="font-mono text-[0.9375rem] text-ink">/u/yourname</span>. It becomes
                a profile you can share on a résumé, in a README, or with a hiring team — built
                from commits and evidence, not claims.
              </p>

              <ul className="mt-6 max-w-lg space-y-3 text-base leading-relaxed text-muted">
                <li className="flex gap-3">
                  <BadgeCheck
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Skills level up from tagged commits, never from self-rated stars.
                </li>
                <li className="flex gap-3">
                  <BadgeCheck
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  A contribution graph that combines your journal with GitHub activity.
                </li>
                <li className="flex gap-3">
                  <BadgeCheck
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  A weekly Wrapped card when you want a quick recap.
                </li>
              </ul>

              <p className="mt-6 text-sm text-muted">
                Private until you turn it on. You can switch it off at any time.
              </p>
            </div>

            <div
              role="img"
              aria-label="Preview of a public LevelGit profile for Maya Okafor: 38 commits, 14 focused hours, 6 skills, and a 14-week contribution graph."
              className="min-w-0 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold text-ink"
                    aria-hidden="true"
                  >
                    MO
                  </span>
                  <div className="min-w-0">
                    <p className="text-lg font-semibold tracking-tight text-ink">Maya Okafor</p>
                    <p className="truncate font-mono text-xs text-muted">levelgit.app/u/maya</p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 text-xs font-medium text-moss">
                  <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
                  Public
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted">
                Learning full-stack engineering, in public since March.
              </p>

              <dl className="mt-5 grid grid-cols-3 divide-x divide-border border-y border-border text-center">
                <div className="min-w-0 px-2 py-4">
                  <dt className="text-xs font-medium text-muted">Commits</dt>
                  <dd className="mt-1 font-mono text-lg text-ink sm:text-xl">38</dd>
                </div>
                <div className="min-w-0 px-2 py-4">
                  <dt className="text-xs font-medium text-muted">Focused</dt>
                  <dd className="mt-1 font-mono text-lg text-ink sm:text-xl">14h</dd>
                </div>
                <div className="min-w-0 px-2 py-4">
                  <dt className="text-xs font-medium text-muted">Skills</dt>
                  <dd className="mt-1 font-mono text-lg text-ink sm:text-xl">6</dd>
                </div>
              </dl>

              <div className="mt-5 space-y-4">
                {SKILLS.map((skill) => (
                  <div key={skill.name}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium text-ink">{skill.name}</span>
                      <span className="font-mono text-xs text-muted">Lv {skill.level}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-indigo"
                        style={{ width: skill.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
                <div>
                  <p className="text-sm font-medium text-ink">Last 14 weeks</p>
                  <p className="mt-0.5 text-xs text-muted">Commits plus GitHub activity</p>
                </div>
                <HeatGrid />
              </div>
            </div>
          </div>
        </section>

        <section id="privacy" className="scroll-mt-20 border-b border-border bg-surface-2/60">
          <div className="container-page py-14 sm:py-16 lg:py-20">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-16">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-accent-soft text-accent">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  Private by default. Yours to share.
                </h2>
              </div>
              <div className="min-w-0 space-y-4 text-base leading-relaxed text-muted">
                <p>
                  Your journal stays visible only to you until you choose to publish your profile.
                  Nothing becomes public because you signed up.
                </p>
                <p>
                  When you publish, your commits, skill levels, and contribution graph appear at
                  your own link — and you can turn your public profile off again at any time.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="container-page py-16 text-center sm:py-20 lg:py-24">
            <h2 className="mx-auto max-w-2xl font-display text-headline font-semibold text-ink">
              Start with one commit.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Write down what you learned today. Future you gets a clear record of how far
              you&apos;ve come — and proof to show for it.
            </p>
            <div className="mx-auto mt-8 w-full max-w-xs sm:max-w-none">
              <Link
                to="/today"
                className={buttonClasses({ size: 'lg', className: 'w-full sm:w-auto sm:min-w-60' })}
              >
                Start your first commit
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-5">
              <Link
                to="/u/demo"
                data-touch-target
                className="inline-flex min-h-11 items-center rounded-input px-2 text-sm font-medium text-accent underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Or explore a sample profile
              </Link>
            </p>
          </div>
        </section>
      </main>

      <footer>
        <div className="container-page flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <Brand />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/u/demo"
              className="inline-flex min-h-11 items-center transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Sample profile
            </Link>
          </nav>
        </div>
        <div className="border-t border-border">
          <div className="container-page py-5">
            <p className="text-xs leading-relaxed text-muted">
              © {new Date().getFullYear()} LevelGit. Version control your growth, in public.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
