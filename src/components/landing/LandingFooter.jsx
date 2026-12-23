import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

const LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#start', label: 'Start here' },
]

const LandingFooter = () => (
  <footer className="border-t border-border bg-bg">
    <div className="container-page py-10 sm:py-12">
      <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        <div>
          <a
            href="#hero"
            aria-label="LevelGit home"
            className="inline-flex min-h-11 items-center rounded-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="font-display text-2xl leading-none font-semibold tracking-[-0.03em] text-ink">
              LevelGit
            </span>
          </a>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            A learning journal for developers. Turn what you learn into commits with real evidence.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:gap-12">
          <div>
            <p className="text-sm font-medium text-ink">Product</p>
            <ul className="mt-3 space-y-2">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-sm text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-input"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-medium text-ink">More</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  to="/login"
                  className="inline-flex min-h-11 items-center text-sm text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-input"
                >
                  Sign in
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/BesufikadHosiso/LevelGit"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-input"
                >
                  GitHub
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">© {new Date().getFullYear()} LevelGit</p>
        <p className="text-sm text-muted">Built for developers who keep learning.</p>
      </div>
    </div>
  </footer>
)

export default LandingFooter
