import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Brand from '../components/layout/Brand'
import ThemeToggle from '../components/ui/ThemeToggle'
import Pill from '../components/ui/Pill'
import SkipLink from '../components/ui/SkipLink'
import { buttonClasses } from '../lib/buttonStyles'
import { cn } from '../lib/utils'
import { usePageTitle } from '../lib/usePageTitle'

const COMMITS = [
  {
    hash: 'a3f9c2',
    title: 'Understood how useEffect cleanup actually works',
    body: 'Built a subscription demo to watch cleanup run on unmount.',
    skills: ['react', 'hooks'],
    evidence: 'github.com/maya/demos/commit/8c1',
    time: '25 min',
    dot: 'bg-accent',
  },
  {
    hash: '7b21e0',
    title: 'Wrote a recursive descent parser for a toy language',
    body: 'Handled precedence in 40 lines and finally understood grammar tables.',
    skills: ['typescript', 'compilers'],
    evidence: 'github.com/maya/parse-notes/pull/4',
    time: '45 min',
    dot: 'bg-moss',
  },
  {
    hash: 'c04d18',
    title: 'Fixed auth redirects by reading the callback URL twice',
    body: 'Learned why PKCE needs a separate code exchange step on the server.',
    skills: ['supabase', 'auth'],
    evidence: 'levelgit.app/u/maya/log/c04d18',
    time: '1 h 10 m',
    dot: 'bg-indigo',
  },
]

const ANATOMY = [
  {
    title: 'One insight',
    description:
      'The sentence you would tell a teammate at lunch. If you cannot write it, the session is not done yet.',
  },
  {
    title: 'Something you built',
    description:
      'A snippet, a demo, a fix, or a test. Small counts, as long as it proves the insight.',
  },
  {
    title: 'Evidence',
    description:
      'Paste a commit, a pull request, a live URL, or a short note. A link is optional; proof is the point.',
  },
  {
    title: 'Skill tags',
    description:
      'Tag what actually moved. Skills level up from tagged commits, never from a self-rated star count.',
  },
]

const DIFF_LINES = [
  { kind: 'remove', key: 'streak', text: '12 days, reset to 0 at midnight' },
  { kind: 'remove', key: 'checklist', text: '43 boxes ticked, nothing to show for it' },
  { kind: 'add', key: 'commit 4e91a0', text: 'learned why React re-renders' },
  { kind: 'add', key: 'evidence', text: 'github.com/maya/project/pull/12' },
  { kind: 'add', key: 'skill', text: 'react · level 3 → 4' },
  { kind: 'add', key: 'momentum', text: 'one freeze covered Saturday' },
]

const HEAT_CLASSES = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']

function buildHeat(weeks) {
  return Array.from({ length: weeks * 7 }, (_, index) => {
    const week = Math.floor(index / 7)
    const day = index % 7
    if (day === 6) return week % 4 === 0 ? 1 : 0
    if (day === 5 && week % 3 === 0) return 0
    return [1, 2, 0, 3, 2, 4, 1, 0, 2, 3][(week * 3 + day) % 10]
  })
}

const HeatGrid = ({ weeks = 14 }) => {
  const cells = buildHeat(weeks)
  return (
    <div className="grid grid-flow-col grid-rows-7 gap-[3px]" aria-hidden="true">
      {cells.map((level, index) => (
        <span key={index} className={cn('h-2.5 w-2.5 rounded-[3px]', HEAT_CLASSES[level])} />
      ))}
    </div>
  )
}

const SKILLS = [
  { name: 'React', level: 4, width: '80%' },
  { name: 'TypeScript', level: 3, width: '60%' },
  { name: 'System design', level: 2, width: '42%' },
]

const Landing = () => {
  usePageTitle('LevelGit — Version control your developer growth')

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <SkipLink targetId="main-content" />

      <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Brand />
          <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
            <a href="#manifesto" className="text-sm text-muted transition-colors hover:text-ink">
              Why LevelGit
            </a>
            <a href="#anatomy" className="text-sm text-muted transition-colors hover:text-ink">
              Anatomy of a commit
            </a>
            <a href="#proof" className="text-sm text-muted transition-colors hover:text-ink">
              Public profiles
            </a>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Link
              to="/login"
              data-touch-target
              className="inline-flex h-11 items-center rounded-input px-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-2 sm:px-3"
            >
              Sign in
            </Link>
            <span className="hidden sm:inline-flex">
              <Link to="/today" className={buttonClasses({ size: 'sm' })}>
                Start free
              </Link>
            </span>
          </div>
        </div>
      </header>

      <main id="main-content">
        <section className="border-b border-border bg-graph-paper">
          <div className="container-page grid gap-12 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:py-24">
            <div className="min-w-0">
              <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                <span className="h-px w-6 bg-border-strong" aria-hidden="true" />
                A learning journal for developers
              </p>
              <h1 className="mt-5 font-display text-display text-ink">
                Git tracks your code.
                <span className="block text-accent italic">LevelGit tracks the developer.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                A public learning journal that works like a codebase. Write down what clicked, link
                the proof, tag the skill it moved, and let a real history build up — one commit at
                a time.
              </p>

              <div className="mt-8 grid w-full max-w-lg gap-3 sm:grid-cols-2">
                <Link
                  to="/today"
                  className={buttonClasses({ size: 'lg', fullWidth: true })}
                >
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
              <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
                Free to use. Private by default. Public only when you decide to share it.
              </p>
            </div>

            <div className="min-w-0">
              <div className="overflow-hidden rounded-card border border-border bg-surface">
                <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
                  <span className="label-mono">Latest commits</span>
                  <span className="truncate font-mono text-[11px] text-muted">
                    ~/journal · main
                  </span>
                </div>

                <ol className="divide-y divide-border">
                  {COMMITS.map((commit) => (
                    <li key={commit.hash} className="px-5 py-4">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
                        <span
                          className={cn('h-2 w-2 shrink-0 rounded-full', commit.dot)}
                          aria-hidden="true"
                        />
                        <span>{commit.hash}</span>
                        <span aria-hidden="true">·</span>
                        <span>{commit.time}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-snug font-semibold text-ink">
                        {commit.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{commit.body}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          {commit.skills.map((skill) => (
                            <Pill key={skill}>{skill}</Pill>
                          ))}
                        </div>
                        <span className="min-w-0 max-w-full truncate font-mono text-[11px] text-indigo">
                          {commit.evidence}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-surface-2 px-5 py-4">
                  <div className="min-w-0">
                    <p className="label-mono">GitHub activity</p>
                    <p className="mt-1 text-xs text-muted">Last 14 weeks, imported automatically</p>
                  </div>
                  <HeatGrid />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="manifesto" className="scroll-mt-20 border-b border-border">
          <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-24">
            <div className="min-w-0">
              <p className="label-mono">01 — Why another tracker</p>
              <h2 className="mt-4 font-display text-headline text-ink">
                A streak proves you showed up.{' '}
                <span className="text-accent italic">A commit shows what changed.</span>
              </h2>
            </div>

            <div className="min-w-0 space-y-6">
              <p className="text-base leading-relaxed text-muted sm:text-lg">
                Most learning trackers are private checklists with a counter attached. Miss a day
                and the number disappears, along with the motivation to come back. What you
                actually learned is nowhere to be found.
              </p>
              <p className="text-base leading-relaxed text-muted">
                LevelGit keeps the history instead. Every session becomes a small, readable entry
                with the insight, the thing you built, and the evidence behind it. Miss a day and
                a freeze protects your momentum — no reset, no guilt.
              </p>

              <figure className="overflow-hidden rounded-card border border-border bg-surface">
                <figcaption className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
                  <span className="label-mono">What changes when you switch</span>
                  <span className="shrink-0 font-mono text-[11px] text-muted">git diff</span>
                </figcaption>
                <div className="space-y-2 p-4 font-mono text-xs leading-relaxed sm:text-[13px]">
                  {DIFF_LINES.map((line) => {
                    const isAdd = line.kind === 'add'
                    return (
                      <p key={`${line.kind}-${line.key}`} className="flex gap-3">
                        <span
                          className={cn(
                            'w-3 shrink-0 font-semibold select-none',
                            isAdd ? 'text-moss' : 'text-danger',
                          )}
                          aria-hidden="true"
                        >
                          {isAdd ? '+' : '−'}
                        </span>
                        <span className="min-w-0">
                          <span className="sr-only">{isAdd ? 'Added: ' : 'Removed: '}</span>
                          <span className={cn('font-medium', isAdd ? 'text-moss' : 'text-danger')}>
                            {line.key}
                          </span>{' '}
                          <span className="text-ink">{line.text}</span>
                        </span>
                      </p>
                    )
                  })}
                </div>
              </figure>
            </div>
          </div>
        </section>

        <section id="anatomy" className="scroll-mt-20 border-b border-border">
          <div className="container-page py-16 sm:py-20 lg:py-24">
            <div className="max-w-2xl">
              <p className="label-mono">02 — Anatomy of a commit</p>
              <h2 className="mt-4 font-display text-headline text-ink">
                Four fields. One honest entry.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                A commit should take a minute to write and still be worth reading a year later.
                That is the whole format.
              </p>
            </div>

            <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14">
              <ol className="divide-y divide-border border-y border-border">
                {ANATOMY.map((part, index) => (
                  <li key={part.title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 py-4">
                    <span className="pt-0.5 font-mono text-xs text-accent" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-ink">{part.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{part.description}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <article className="min-w-0 overflow-hidden rounded-card border border-border bg-surface">
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
                  <span className="font-mono text-xs text-muted">commit 9c41e2</span>
                  <span className="font-mono text-xs text-accent">skill · react +1</span>
                </header>

                <div className="space-y-5 p-5 sm:p-6">
                  <div>
                    <p className="label-mono">Insight</p>
                    <h3 className="mt-2 font-display text-2xl leading-tight text-ink sm:text-[1.75rem]">
                      Built a debounced search hook and finally understood stale closures.
                    </h3>
                  </div>

                  <div className="border-t border-border pt-5">
                    <p className="label-mono">What I built</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      A <code className="font-mono text-[13px] text-ink">useDebouncedValue</code>{' '}
                      hook written from scratch, plus a small test that proves the timer resets on
                      every keystroke.
                    </p>
                  </div>

                  <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                    <div className="min-w-0">
                      <p className="label-mono">Evidence</p>
                      <p className="mt-2 truncate rounded-input border border-border bg-surface-2 px-3 py-2 font-mono text-xs text-indigo">
                        github.com/maya/hooks-lab/pull/4
                      </p>
                    </div>
                    <div>
                      <p className="label-mono">Focused</p>
                      <p className="mt-2 font-mono text-sm text-ink">38 min</p>
                    </div>
                  </div>
                </div>

                <footer className="flex flex-wrap items-center gap-1.5 border-t border-border px-5 py-4 sm:px-6">
                  <Pill selected>react</Pill>
                  <Pill>hooks</Pill>
                  <Pill>typescript</Pill>
                </footer>
              </article>
            </div>
          </div>
        </section>

        <section id="proof" className="scroll-mt-20 border-b border-border">
          <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16 lg:py-24">
            <div className="min-w-0">
              <p className="label-mono">03 — Proof in public</p>
              <h2 className="mt-4 font-display text-headline text-ink">
                Your progress, <span className="text-accent italic">with receipts.</span>
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
                When you are ready, publish your journal at{' '}
                <span className="font-mono text-sm text-ink">/u/yourname</span>. It becomes a
                profile you can put on your resume, in a README, or in a message to a hiring
                manager — built from commits, not claims.
              </p>

              <ul className="mt-6 max-w-lg space-y-3 text-sm leading-relaxed text-muted">
                <li className="flex gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-moss"
                    aria-hidden="true"
                  />
                  Skills that level up from tagged commits — never from self-rated stars.
                </li>
                <li className="flex gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo"
                    aria-hidden="true"
                  />
                  A contribution graph that combines your commits with imported GitHub activity.
                </li>
                <li className="flex gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  A weekly Wrapped card for the days you shipped more than you expected.
                </li>
              </ul>

              <p className="mt-6 text-sm text-muted">
                Private until you flip the switch. You can turn it off again at any time.
              </p>
            </div>

            <div className="min-w-0">
              <article className="overflow-hidden rounded-card border border-border bg-surface">
                <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-muted">levelgit.vercel.app/u/maya</p>
                    <h3 className="mt-2 font-display text-3xl leading-none text-ink">
                      Maya Okafor
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      Learning full-stack engineering, in public since March.
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-moss/30 bg-moss-soft px-2.5 py-1 font-mono text-[11px] text-moss">
                    <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
                    Public
                  </span>
                </header>

                <dl className="grid grid-cols-3 divide-x divide-border border-b border-border text-center">
                  <div className="px-2 py-4">
                    <dt className="label-mono">Commits</dt>
                    <dd className="mt-1 font-mono text-xl text-ink">38</dd>
                  </div>
                  <div className="px-2 py-4">
                    <dt className="label-mono">Focused</dt>
                    <dd className="mt-1 font-mono text-xl text-ink">14h</dd>
                  </div>
                  <div className="px-2 py-4">
                    <dt className="label-mono">Skills</dt>
                    <dd className="mt-1 font-mono text-xl text-ink">6</dd>
                  </div>
                </dl>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="label-mono">Skills</p>
                    <p className="label-mono">Level</p>
                  </div>
                  {SKILLS.map((skill) => (
                    <div key={skill.name}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-ink">{skill.name}</span>
                        <span className="font-mono text-xs text-muted">Lv {skill.level}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: skill.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-4 sm:px-6">
                  <div className="min-w-0">
                    <p className="label-mono">Last 14 weeks</p>
                    <p className="mt-1 text-xs text-muted">Commits plus GitHub activity</p>
                  </div>
                  <HeatGrid />
                </footer>
              </article>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-graph-paper">
          <div className="container-page py-16 text-center sm:py-20 lg:py-24">
            <p className="label-mono">Start today</p>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-headline text-ink">
              One commit is enough to <span className="text-accent italic">start a history.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted">
              Write down what you learned today. Future you gets a record of how far you have
              come — and proof to show for it.
            </p>
            <div className="mx-auto mt-8 grid w-full max-w-lg gap-3 sm:grid-cols-2">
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
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <Brand />
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Version control your growth, in public.
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted sm:justify-end"
          >
            <a href="#manifesto" className="transition-colors hover:text-ink">
              Why LevelGit
            </a>
            <a href="#anatomy" className="transition-colors hover:text-ink">
              Anatomy of a commit
            </a>
            <Link to="/u/demo" className="transition-colors hover:text-ink">
              See a sample profile
            </Link>
            <Link to="/login" className="transition-colors hover:text-ink">
              Sign in
            </Link>
          </nav>
        </div>
        <div className="container-page flex flex-col gap-1 border-t border-border py-5 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} LevelGit</p>
          <p>Paper, ink, and commit history.</p>
        </div>
      </footer>
    </div>
  )
}

export default Landing
