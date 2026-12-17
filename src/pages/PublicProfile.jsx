import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  GitCommitHorizontal,
  Link2,
  UserRound,
} from 'lucide-react'
import PublicShell from '../components/layout/PublicShell'
import Pill from '../components/ui/Pill'
import HeatGrid from '../components/ui/HeatGrid'
import { buttonClasses } from '../lib/buttonStyles'
import { usePageTitle } from '../lib/usePageTitle'

const SKILLS = [
  { name: 'React', level: 4, width: '80%' },
  { name: 'TypeScript', level: 3, width: '60%' },
  { name: 'System design', level: 2, width: '42%' },
]

const COMMITS = [
  {
    hash: 'a3f9c2',
    meta: 'Today · 25 min',
    title: 'Understood how useEffect cleanup actually works',
    skills: ['react', 'hooks'],
    evidence: 'github.com/maya/demos/pull/8',
  },
  {
    hash: '7b21e0',
    meta: 'Yesterday · 45 min',
    title: 'Wrote a recursive descent parser for a toy language',
    skills: ['typescript', 'compilers'],
    evidence: 'github.com/maya/parse-notes/pull/4',
  },
  {
    hash: 'c04d18',
    meta: '3 days ago · 1 h 10 m',
    title: 'Fixed auth redirects by reading the callback URL twice',
    skills: ['supabase', 'auth'],
    evidence: 'github.com/maya/auth-lab/pull/2',
  },
]

const STATS = [
  { label: 'Commits', value: '38' },
  { label: 'Focused', value: '14h' },
  { label: 'Skills', value: '6' },
]

const LEGEND = ['bg-heat-0', 'bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4']

function SampleProfile() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-input px-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          LevelGit
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 text-xs font-medium text-moss">
          <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
          Sample profile
        </span>
      </div>

      <article className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <header className="p-5 sm:p-8">
          <div className="flex min-w-0 items-center gap-4">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-surface-2 text-base font-semibold text-ink"
              aria-hidden="true"
            >
              MO
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Maya Okafor
              </h1>
              <p className="mt-1 truncate font-mono text-sm text-muted">levelgit.app/u/maya</p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                Learning full-stack engineering, one commit at a time. Currently focused on React,
                TypeScript, and system design.
              </p>
            </div>
          </div>
        </header>

        <dl className="grid grid-cols-3 divide-x divide-border border-y border-border text-center">
          {STATS.map((stat) => (
            <div key={stat.label} className="px-2 py-4">
              <dt className="text-xs font-medium text-muted">{stat.label}</dt>
              <dd className="mt-1 font-mono text-xl text-ink">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-8 p-5 sm:p-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section aria-labelledby="skills-heading" className="min-w-0">
            <h2 id="skills-heading" className="text-base font-semibold text-ink">
              Skills
            </h2>
            <p className="mt-1 text-sm text-muted">Built from tagged commits.</p>
            <div className="mt-5 space-y-4">
              {SKILLS.map((skill) => (
                <div key={skill.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium text-ink">{skill.name}</span>
                    <span className="font-mono text-xs text-muted">
                      Level {skill.level} of 5
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2"
                    role="progressbar"
                    aria-label={`${skill.name} level ${skill.level} of 5`}
                    aria-valuemin={0}
                    aria-valuemax={5}
                    aria-valuenow={skill.level}
                  >
                    <div className="h-full rounded-full bg-indigo" style={{ width: skill.width }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="commits-heading" className="min-w-0">
            <h2 id="commits-heading" className="text-base font-semibold text-ink">
              Recent commits
            </h2>
            <p className="mt-1 text-sm text-muted">The work behind the levels.</p>
            <ol className="mt-4 divide-y divide-border border-y border-border">
              {COMMITS.map((commit) => (
                <li key={commit.hash} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5 text-ink">
                      <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      {commit.hash}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{commit.meta}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-snug font-medium text-ink">
                    {commit.title}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                    {commit.skills.map((skill) => (
                      <Pill key={skill}>{skill}</Pill>
                    ))}
                    <span className="inline-flex min-w-0 items-center gap-1 font-mono text-xs text-indigo">
                      <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="break-all">{commit.evidence}</span>
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <footer className="border-t border-border p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Contribution graph</h2>
              <p className="mt-1 text-sm text-muted">
                Last 14 weeks · commits plus GitHub activity
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>Less</span>
              <span className="flex items-center gap-1" aria-hidden="true">
                {LEGEND.map((tone) => (
                  <span key={tone} className={`h-2.5 w-2.5 rounded-[3px] ${tone}`} />
                ))}
              </span>
              <span>More</span>
            </div>
          </div>
          <div className="mt-4">
            <HeatGrid weeks={14} />
          </div>
        </footer>
      </article>

      <div className="mt-8 rounded-card border border-border bg-surface-2/60 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            This is a sample profile.
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Publish your journal to create your own at{' '}
            <span className="font-mono text-xs text-ink">/u/yourname</span>.
          </p>
        </div>
        <Link
          to="/today"
          className={buttonClasses({
            size: 'md',
            className: 'mt-4 w-full sm:mt-0 sm:w-auto sm:shrink-0',
          })}
        >
          Start your first commit
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

function ProfileUnavailable() {
  return (
    <div className="mx-auto max-w-md py-8 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-2 text-muted">
        <UserRound className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">
        Profile not available
      </h1>
      <p className="mt-2 text-base leading-relaxed text-muted">
        This profile doesn&apos;t exist or hasn&apos;t been made public yet.
      </p>
      <div className="mt-6 flex flex-col items-center gap-2">
        <Link
          to="/u/demo"
          className={buttonClasses({ variant: 'secondary', fullWidth: true, className: 'max-w-xs' })}
        >
          See a sample profile
        </Link>
        <Link to="/" className={buttonClasses({ variant: 'ghost' })}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </div>
  )
}

const PublicProfile = () => {
  const { username } = useParams()
  const isSample = username === 'demo'
  usePageTitle(isSample ? 'Sample profile · LevelGit' : 'Profile · LevelGit')

  return <PublicShell>{isSample ? <SampleProfile /> : <ProfileUnavailable />}</PublicShell>
}

export default PublicProfile
