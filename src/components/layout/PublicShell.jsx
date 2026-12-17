import { Link, useLocation } from 'react-router-dom'
import Brand from './Brand'
import ThemeToggle from '../ui/ThemeToggle'
import SkipLink from '../ui/SkipLink'
import { buttonClasses } from '../../lib/buttonStyles'

const PublicShell = ({ children }) => {
  const { pathname } = useLocation()
  const showSignIn = pathname !== '/login'

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <SkipLink targetId="main-content" />
      <header className="border-b border-border bg-bg/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Brand />
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            {showSignIn && (
              <Link
                to="/login"
                data-touch-target
                className={buttonClasses({
                  variant: 'secondary',
                  size: 'sm',
                  className: 'px-3',
                })}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main id="main-content" className="container-page flex-1 py-10 lg:py-16">
        {children}
      </main>
    </div>
  )
}

export default PublicShell
