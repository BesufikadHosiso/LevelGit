import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Brand from '../layout/Brand'
import { buttonClasses } from '../../lib/buttonStyles'

const LINKS = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'features', label: 'Features' },
]

const LandingHeader = () => {
  const [active, setActive] = useState('')

  useEffect(() => {
    const getActive = () => {
      if (window.scrollY < window.innerHeight * 0.35) return ''
      const offset = 140
      for (const id of ['features', 'how-it-works']) {
        const el = document.getElementById(id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= offset && rect.bottom > offset) return id
      }
      return ''
    }
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setActive(getActive()))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/80 backdrop-blur-xl">
      <div className="container-page py-3">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <Brand />
          <div className="flex items-center gap-2 sm:gap-3">
            <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
              {LINKS.map((link) => {
                const isActive = active === link.id
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className="inline-flex min-h-11 items-center rounded-input px-3 text-sm font-medium transition-colors duration-300 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    style={{ color: isActive ? 'var(--accent)' : 'var(--muted)' }}
                  >
                    {link.label}
                  </a>
                )
              })}
            </nav>
            <Link
              to="/login"
              data-touch-target
              className="inline-flex min-h-11 items-center rounded-input px-3 text-sm font-medium text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Sign in
            </Link>
            <Link to="/today" className={buttonClasses({ size: 'sm', className: 'rounded-full px-4' })}>
              Start committing
            </Link>
          </div>
        </div>
        <nav aria-label="Primary mobile" className="mt-2 flex items-center gap-1 border-t border-border/60 pt-2 sm:hidden">
          {LINKS.map((link) => {
            const isActive = active === link.id
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? 'location' : undefined}
                className="inline-flex min-h-11 items-center rounded-input px-3 text-sm font-medium transition-colors duration-300 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                style={{ color: isActive ? 'var(--accent)' : 'var(--muted)' }}
              >
                {link.label}
              </a>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export default LandingHeader
