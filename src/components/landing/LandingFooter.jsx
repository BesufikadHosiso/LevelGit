import { Link } from 'react-router-dom'
import Brand from '../layout/Brand'

const LandingFooter = () => (
  <footer className="border-t border-border bg-bg">
    <div className="container-page flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <Brand />
        <p className="text-sm text-muted">Version control your growth.</p>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <Link
          to="/login"
          data-touch-target
          className="inline-flex min-h-11 items-center rounded-input text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Sign in
        </Link>
        <Link
          to="/u/demo"
          data-touch-target
          className="inline-flex min-h-11 items-center rounded-input text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Sample profile
        </Link>
        <a
          href="https://github.com/BesufikadHosiso/LevelGit"
          target="_blank"
          rel="noreferrer noopener"
          data-touch-target
          className="inline-flex min-h-11 items-center rounded-input text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          GitHub
        </a>
      </nav>
    </div>
  </footer>
)

export default LandingFooter
