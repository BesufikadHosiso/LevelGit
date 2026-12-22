import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Brand from '../components/layout/Brand'
import SkipLink from '../components/ui/SkipLink'
import { buttonClasses } from '../lib/buttonStyles'
import { usePageTitle } from '../lib/usePageTitle'
import { useActiveSection } from '../components/landing/useActiveSection'
import { usePrefersReducedMotion } from '../components/landing/useReveal'
import HeroCommitDemo from '../components/landing/HeroCommitDemo'
import ScrollStory from '../components/landing/ScrollStory'
import FeatureGrid from '../components/landing/FeatureGrid'
import ProfilePreview from '../components/landing/ProfilePreview'
import PrivacySection from '../components/landing/PrivacySection'
import LandingFooter from '../components/landing/LandingFooter'

const NAV_LINKS = [
  { id: 'story', label: 'Story' },
  { id: 'features', label: 'Features' },
  { id: 'profile', label: 'Profile' },
  { id: 'privacy', label: 'Privacy' },
]
const SECTION_IDS = NAV_LINKS.map((link) => link.id)

const Landing = () => {
  usePageTitle('LevelGit — Version control your growth')
  const active = useActiveSection(SECTION_IDS)
  const reduced = usePrefersReducedMotion()
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    // Trigger entrance after mount so transitions run (and stay visible if not reduced).
    const id = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const enter = (delay) => ({
    opacity: reduced || entered ? 1 : 0,
    transform: reduced || entered ? 'none' : 'translateY(14px)',
    transition: reduced
      ? 'none'
      : `opacity 600ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms, transform 600ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms`,
  })

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <SkipLink targetId="main-content" />

      <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/80 backdrop-blur-xl">
        <div className="container-page py-2">
          <div className="flex min-h-11 items-center justify-between gap-3">
            <div style={enter(0)}>
              <Brand />
            </div>
            <div className="flex shrink-0 items-center" style={enter(120)}>
              <Link
                to="/login"
                data-touch-target
                className="inline-flex min-h-11 items-center rounded-input px-3 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Sign in
              </Link>
            </div>
          </div>

          <nav
            aria-label="Primary"
            className="flex flex-wrap items-center gap-x-1 gap-y-0 sm:justify-center"
            style={enter(80)}
          >
            {NAV_LINKS.map((link) => {
              const isActive = active === link.id
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className="inline-flex min-h-11 shrink-0 items-center rounded-input px-2 text-[13px] font-medium transition-colors duration-300 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-3 sm:text-sm"
                  style={{ color: isActive ? 'var(--accent)' : 'var(--muted)' }}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>
        </div>
      </header>

      <main id="main-content">
        <section className="overflow-clip">
          <div className="container-page pt-14 pb-16 sm:pt-20 sm:pb-20 lg:pt-28 lg:pb-24">
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
              <div className="max-w-2xl">
                <p
                  className="text-sm font-medium text-muted"
                  style={enter(120)}
                >
                  A learning journal for developers
                </p>
                <h1
                  className="mt-5 font-display text-display font-semibold text-ink"
                  style={enter(180)}
                >
                  Version control your growth.
                </h1>
                <p
                  className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl"
                  style={enter(260)}
                >
                  LevelGit is a learning journal that works like a codebase. Turn what you learn into
                  commits with real evidence, and watch your skills level up.
                </p>

                <div
                  className="mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-2"
                  style={enter(340)}
                >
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

                <p className="mt-5 text-sm text-muted" style={enter(420)}>
                  Free to use. Private by default. Public only when you choose.
                </p>
              </div>

              <div style={enter(420)}>
                <HeroCommitDemo />
              </div>
            </div>
          </div>
        </section>

        <ScrollStory />
        <FeatureGrid />
        <ProfilePreview />
        <PrivacySection />

        <section className="bg-bg">
          <div className="container-page py-20 text-center sm:py-24 lg:py-32">
            <p className="text-sm font-medium text-muted">Ready when you are</p>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-headline font-semibold text-ink">
              Start with one commit.
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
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

      <LandingFooter />
    </div>
  )
}

export default Landing
