import { Link, useLocation } from 'react-router-dom'
import Brand from './Brand'
import ThemeToggle from '../ui/ThemeToggle'
import { buttonClasses } from '../../lib/buttonStyles'

const PublicShell = ({ children }) => {
  const { pathname } = useLocation()
  const showSignIn = pathname !== '/login'

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <header className="border-b border-border bg-bg/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <Brand />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {showSignIn && (
              <Link
                to="/login"
                className={buttonClasses({
                  variant: 'secondary',
                  size: 'sm',
                  className: 'hidden sm:inline-flex',
                })}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="container-page py-10 lg:py-16">{children}</main>
    </div>
  )
}

export default PublicShell
