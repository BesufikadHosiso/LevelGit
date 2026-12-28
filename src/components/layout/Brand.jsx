import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

const LogoMark = ({ className = 'h-7 w-7' }) => (
  <svg
    viewBox="442 140 396 396"
    aria-hidden="true"
    focusable="false"
    className={cn('shrink-0 text-accent', className)}
    fill="none"
  >
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M475 397 L540 360 V313 L605 276 V228 L673 263 V433 H805 V499 H556 L475 452 Z M497 405 L541 379 L604 414 L557 441 Z M561 319 L608 292 L669 327 L623 355 Z"
    />
    <g stroke="currentColor" strokeWidth="15" strokeLinejoin="miter">
      <path d="M612.5 250 V229 L696 181 L798 241 V357" />
      <path d="M694 230 V418" />
      <path d="M694 332 L734 309 V272 M734 278 L798 241" />
    </g>
    <circle cx="694" cy="230" r="16" fill="currentColor" />
    <circle cx="734" cy="272" r="15.5" fill="currentColor" />
  </svg>
)

const Brand = ({ className = '', to = '/', showWordmark = true }) => {
  return (
    <Link
      to={to}
      aria-label="LevelGit home"
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <LogoMark className="h-8 w-8" />
      {showWordmark ? (
        <span className="font-display text-2xl leading-none font-semibold tracking-[-0.03em] text-ink">
          LevelGit
        </span>
      ) : null}
    </Link>
  )
}

export { LogoMark }
export default Brand
