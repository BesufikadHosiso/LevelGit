import { BadgeCheck } from 'lucide-react'
import HeatGrid from '../ui/HeatGrid'
import Reveal from './Reveal'
import { usePrefersReducedMotion, useReveal } from './useReveal'

const SKILLS = [
  { name: 'React', level: 4, width: 80 },
  { name: 'TypeScript', level: 3, width: 60 },
  { name: 'System design', level: 2, width: 42 },
]

const ProfilePreview = () => {
  const [ref, visible] = useReveal(0.2)
  const reduced = usePrefersReducedMotion()
  const show = reduced || visible
  const bars = show

  return (
    <section id="profile" className="scroll-mt-24 bg-surface-2/40 py-20 sm:py-24 lg:py-28" aria-labelledby="profile-heading">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <Reveal>
          <p className="text-sm font-medium text-muted">Public profile</p>
          <h2 id="profile-heading" className="mt-4 text-headline font-semibold tracking-tight text-ink">
            Your progress, with receipts.
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            When you&apos;re ready, publish your journal at{' '}
            <span className="font-mono text-[0.9375rem] text-ink">/u/yourname</span>. It becomes
            a profile you can share on a résumé, in a README, or with a hiring team — built
            from commits and evidence, not claims.
          </p>

          <ul className="mt-8 max-w-lg space-y-4 text-base leading-relaxed text-muted">
            {[
              'Skills level up from tagged commits, never from self-rated stars.',
              'A contribution graph that combines your journal with GitHub activity.',
              'A weekly Wrapped card when you want a quick recap.',
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="mt-8 text-sm text-muted">
            Private until you turn it on. You can switch it off at any time.
          </p>
        </Reveal>

        <div ref={ref}>
          <div
            className="rounded-[24px] border border-border bg-surface p-6 shadow-popover sm:p-8"
            style={{
              opacity: show ? 1 : 0,
              transform: show ? 'translateY(0px)' : 'translateY(18px)',
              transition: reduced ? 'none' : 'opacity 600ms cubic-bezier(0.2,0.8,0.2,1), transform 600ms cubic-bezier(0.2,0.8,0.2,1)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium tracking-wide text-muted uppercase">Sample profile</p>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 text-xs font-medium text-moss">
                <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
                Public
              </span>
            </div>

            <div className="mt-6 flex min-w-0 items-center gap-4">
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-surface-2 text-base font-semibold text-ink"
                aria-hidden="true"
              >
                MO
              </span>
              <div className="min-w-0">
                <p className="text-xl font-semibold tracking-tight text-ink">Maya Okafor</p>
                <p className="truncate font-mono text-xs text-muted">levelgit.vercel.app/u/maya</p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              Learning full-stack engineering, in public.
            </p>

            <dl className="mt-6 grid grid-cols-3 gap-3">
              {[
                { label: 'Commits', value: '38' },
                { label: 'Focus', value: '14h' },
                { label: 'Skills', value: '6' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-[12px] bg-surface-2 px-3 py-4 text-center">
                  <dt className="text-xs font-medium text-muted">{stat.label}</dt>
                  <dd className="mt-1 font-mono text-xl text-ink">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 space-y-4">
              {SKILLS.map((skill) => (
                <div key={skill.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium text-ink">{skill.name}</span>
                    <span className="font-mono text-xs text-muted">Lv {skill.level}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-indigo"
                      style={{
                        width: bars ? `${skill.width}%` : '0%',
                        transition: reduced ? 'none' : 'width 700ms cubic-bezier(0.2,0.8,0.2,1) 180ms',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink">Last 14 weeks</p>
                  <p className="mt-0.5 text-xs text-muted">Commits plus GitHub activity</p>
                </div>
                <HeatGrid />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProfilePreview
