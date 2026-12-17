import { Link, useLocation } from 'react-router-dom'
import Brand from './Brand'
import ThemeToggle from '../ui/ThemeToggle'
import SkipLink from '../ui/SkipLink'

const PublicShell = ({ children }) => {
  const { pathname } = useLocation()
  const showSignIn = pathname !== '/login'

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <SkipLink targetId="main-content" />
      <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Brand />
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <ThemeToggle />
            {showSignIn && (
              <Link
                to="/login"
                data-touch-target
                className="inline-flex min-h-11 items-center rounded-input px-3 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main id="main-content" className="container-page flex-1 py-10 sm:py-12 lg:py-16">
        {children}
      </main>
    </div>
  )
}

export default PublicShell
