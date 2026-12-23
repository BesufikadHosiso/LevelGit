import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Brand from '../layout/Brand'
import { buttonClasses } from '../../lib/buttonStyles'

const LINKS = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'features', label: 'Features' },
]

const LandingHeader = () => {
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const dialogRef = useRef(null)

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

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    return undefined
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const media = window.matchMedia('(min-width: 640px)')
    const closeOnDesktop = (event) => {
      if (event.matches) setOpen(false)
    }
    media.addEventListener('change', closeOnDesktop)
    return () => media.removeEventListener('change', closeOnDesktop)
  }, [open])

  const closeMenu = () => setOpen(false)

  const onDialogClick = (event) => {
    if (event.target === dialogRef.current) closeMenu()
  }

  const navLinkClass =
    'inline-flex min-h-11 items-center rounded-input px-3 text-sm font-medium transition-colors duration-300 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/80 backdrop-blur-xl">
      <div className="container-page py-3">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <Brand />

          <div className="hidden items-center gap-2 sm:flex sm:gap-3">
            <nav aria-label="Primary" className="flex items-center gap-1">
              {LINKS.map((link) => {
                const isActive = active === link.id
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={navLinkClass}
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

          <button
            type="button"
            aria-label="Open menu"
            aria-controls="landing-mobile-menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-input border border-border bg-surface text-ink transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id="landing-mobile-menu"
        aria-label="Site menu"
        onCancel={(event) => {
          event.preventDefault()
          closeMenu()
        }}
        onClose={closeMenu}
        onClick={onDialogClick}
        className="landing-drawer fixed inset-0 m-0 ml-auto h-dvh max-h-dvh w-[min(20rem,calc(100vw-1.5rem))] max-w-[calc(100vw-1.5rem)] overflow-hidden border-l border-border bg-surface p-0 text-ink backdrop:bg-scrim/45 backdrop:backdrop-blur-[2px]"
      >
        <div className="flex h-full flex-col">
          <div className="flex min-h-14 items-center justify-between border-b border-border px-5 py-3">
            <p className="text-sm font-medium text-muted">Menu</p>
            <button
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
              className="inline-flex h-11 w-11 items-center justify-center rounded-input text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile primary" className="flex flex-col gap-1 px-3 py-4">
            {LINKS.map((link) => {
              const isActive = active === link.id
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={closeMenu}
                  className="flex min-h-11 items-center rounded-input px-3 text-base font-medium transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  style={{ color: isActive ? 'var(--accent)' : 'var(--ink)' }}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>

          <div className="mt-auto border-t border-border px-5 py-5">
            <div className="flex flex-col gap-3">
              <Link
                to="/login"
                onClick={closeMenu}
                className={buttonClasses({ variant: 'secondary', fullWidth: true, className: 'rounded-full' })}
              >
                Sign in
              </Link>
              <Link
                to="/today"
                onClick={closeMenu}
                className={buttonClasses({ fullWidth: true, className: 'rounded-full' })}
              >
                Start committing
              </Link>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  )
}

export default LandingHeader
