import { useEffect, useRef, useState } from 'react'
import { Check, GitCommitHorizontal, Link2, Timer } from 'lucide-react'
import Pill from '../ui/Pill'
import { usePrefersReducedMotion } from './useReveal'

const FULL_TEXT = 'Understood how useEffect cleanup actually works.'

const HeroCommitDemo = () => {
  const reduced = usePrefersReducedMotion()
  const [typed, setTyped] = useState('')
  const [done, setDone] = useState(false)
  const timerRef = useRef({ start: 0, interval: 0, finish: 0 })

  useEffect(() => {
    if (reduced) return undefined
    const timers = timerRef.current
    let i = 0
    timers.start = window.setTimeout(() => {
      timers.interval = window.setInterval(() => {
        i += 1
        setTyped(FULL_TEXT.slice(0, i))
        if (i >= FULL_TEXT.length) {
          window.clearInterval(timers.interval)
          timers.finish = window.setTimeout(() => setDone(true), 220)
        }
      }, 28)
    }, 700)
    return () => {
      window.clearTimeout(timers.start)
      window.clearInterval(timers.interval)
      window.clearTimeout(timers.finish)
    }
  }, [reduced])

  const shownTyped = reduced ? FULL_TEXT : typed
  const shownDone = reduced ? true : done

  return (
    <figure className="mx-auto w-full max-w-2xl">
      <div className="rounded-[20px] border border-border bg-surface p-5 shadow-card sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-input bg-surface-2 text-ink">
              <GitCommitHorizontal className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-sm text-muted">commit a3f9c2</p>
              <p className="text-xs text-muted">Sample commit</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              <Timer className="h-4 w-4" aria-hidden="true" />
              25 min
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 text-xs font-medium text-moss"
              style={{
                opacity: shownDone ? 1 : 0,
                transform: shownDone ? 'scale(1)' : 'scale(0.96)',
                transition: reduced ? 'none' : 'opacity 220ms cubic-bezier(0.2,0.8,0.2,1), transform 220ms cubic-bezier(0.2,0.8,0.2,1)',
              }}
              aria-label={shownDone ? 'Committed' : 'Committing'}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Committed
            </span>
          </div>
        </div>

        <p className="mt-6 min-h-[4.5rem] font-sans text-2xl leading-snug font-semibold tracking-tight text-ink sm:min-h-[3.5rem] sm:text-[1.75rem]">
          <span>{shownTyped}</span>
          {!shownDone && !reduced && (
            <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[2px] bg-accent align-baseline motion-safe:animate-pulse" aria-hidden="true" />
          )}
        </p>

        <div className="mt-6 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted">What I built</p>
            <p className="mt-1.5 text-base leading-relaxed text-ink">
              A subscription demo that shows cleanup running on unmount, with a test to prove it.
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted">Evidence</p>
            <p className="mt-1.5 inline-flex min-w-0 max-w-full items-start gap-2 rounded-input border border-border bg-surface-2 px-3 py-2 font-mono text-xs leading-relaxed text-indigo">
              <Link2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-all">github.com/maya/demos/pull/8</span>
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-5">
          <Pill>react</Pill>
          <Pill>hooks</Pill>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-sm leading-relaxed text-muted">
        A commit in LevelGit: one insight, what you built, and evidence.
      </figcaption>
    </figure>
  )
}

export default HeroCommitDemo
