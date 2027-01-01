import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Skeleton from '../ui/Skeleton'
import ProgressSwitch from '../layout/ProgressSwitch'
import WrappedArtwork from './WrappedArtwork'
import { POSTER_H, POSTER_W, STORY_IDS, storyLabel } from './wrappedStories'
import { WRAPPED_PERIODS } from '../../lib/wrapped'

function PeriodPicker({ period, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">Wrapped period</legend>
      <div className="inline-flex rounded-card border border-border bg-surface-2 p-1">
        {Object.entries(WRAPPED_PERIODS).map(([value, config]) => (
          <label key={value} className="relative cursor-pointer">
            <input
              type="radio"
              name="wrapped-period"
              value={value}
              checked={period === value}
              onChange={() => onChange(value)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center rounded-input px-4 text-sm font-medium text-muted transition-colors peer-checked:bg-surface peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              This {config.label.toLowerCase()}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event) => setReduced(event.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])
  return reduced
}

const WrappedView = ({
  username,
  displayName,
  summary,
  period,
  onPeriodChange,
  shareUrl,
  isLoading = false,
  error = null,
  onRetry,
  backHref,
  isSample = false,
  isOwner = false,
}) => {
  void displayName
  void shareUrl

  const navigate = useNavigate()
  const reducedMotion = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)

  const frameRef = useRef(null)
  const pointerRef = useRef(null)
  const exportRefs = useRef({})
  const [scale, setScale] = useState(0.35)
  const [exporting, setExporting] = useState('')
  const [exportError, setExportError] = useState('')

  const story = STORY_IDS[index]
  const total = STORY_IDS.length
  const activeSummary = useMemo(() => ({ ...summary, username }), [summary, username])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const update = () => {
      const w = frame.clientWidth
      if (w > 0) setScale(w / POSTER_W)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(frame)
    return () => ro.disconnect()
  }, [isLoading, error])

  const goTo = useCallback((nextIndex) => {
    setIndex(() => Math.max(0, Math.min(total - 1, nextIndex)))
  }, [total])

  const goPrev = useCallback(() => goTo(index - 1), [goTo, index])
  const goNext = useCallback(() => goTo(index + 1), [goTo, index])

  const renderStoryPng = useCallback(async (storyId) => {
    const storyBackground = {
      opening: '#D4551F',
      effort: '#F6F5F1',
      skills: '#1A1411',
      'best-day': '#141413',
    }
    const node = exportRefs.current[storyId]
    if (!node) throw new Error(`Missing artwork for ${storyId}`)
    if (document.fonts?.ready) await document.fonts.ready
    const { toPng } = await import('html-to-image')
    return toPng(node, {
      cacheBust: true,
      pixelRatio: 1,
      width: POSTER_W,
      height: POSTER_H,
      canvasWidth: POSTER_W,
      canvasHeight: POSTER_H,
      backgroundColor: storyBackground[storyId] || '#141413',
      style: { transform: 'none', margin: '0' },
    })
  }, [])

  const downloadDataUrl = useCallback((dataUrl, filename) => {
    const link = document.createElement('a')
    link.download = filename
    link.href = dataUrl
    link.click()
  }, [])

  const downloadStory = useCallback(async (storyId = story) => {
    setExportError('')
    setExporting(storyId)
    try {
      const dataUrl = await renderStoryPng(storyId)
      downloadDataUrl(dataUrl, `levelgit-${username}-wrapped-${period}-${storyId}.png`)
    } catch (caught) {
      console.error('Wrapped export failed:', caught)
      setExportError('This story could not be exported. Try again.')
    } finally {
      setExporting('')
    }
  }, [downloadDataUrl, period, renderStoryPng, story, username])

  const downloadAll = useCallback(async () => {
    setExportError('')
    setExporting('all')
    try {
      for (const storyId of STORY_IDS) {
        const dataUrl = await renderStoryPng(storyId)
        downloadDataUrl(dataUrl, `levelgit-${username}-wrapped-${period}-${storyId}.png`)
        // Small yield helps browsers handle sequential downloads.
        await new Promise((resolve) => setTimeout(resolve, 150))
      }
    } catch (caught) {
      console.error('Wrapped export-all failed:', caught)
      setExportError('Some stories could not be exported. Try again.')
    } finally {
      setExporting('')
    }
  }, [downloadDataUrl, period, renderStoryPng, username])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented) return
      const target = event.target
      const tag = target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goPrev()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev])

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pointerRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false }
  }
  const onPointerMove = (event) => {
    const start = pointerRef.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) start.moved = true
  }
  const onPointerUp = (event) => {
    const start = pointerRef.current
    pointerRef.current = null
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext()
      else goPrev()
      return
    }
    // Tap (not a swipe): left/right halves navigate.
    if (!start.moved) {
      const rect = frameRef.current?.getBoundingClientRect()
      if (!rect) return
      const x = event.clientX - rect.left
      if (x < rect.width * 0.35) goPrev()
      else goNext()
    }
  }
  const onPointerCancel = () => {
    pointerRef.current = null
  }

  let body
  if (isLoading) {
    body = (
      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start" role="status" aria-label="Loading wrapped">
        <div className="space-y-4">
          <Skeleton className="h-2 w-full rounded-full" />
          <Skeleton className="aspect-[9/16] w-full rounded-[2px]" />
          <Skeleton className="h-11 w-full rounded-input" />
        </div>
        <div className="space-y-4 pt-2 lg:pt-10">
          <Skeleton className="h-4 w-24 rounded" />
          <Skeleton className="h-10 w-64 rounded" />
          <Skeleton className="h-20 w-full max-w-sm rounded" />
        </div>
      </div>
    )
  } else if (error) {
    body = (
      <Card className="max-w-lg p-6">
        <h2 className="text-lg font-semibold text-ink">Wrapped could not load</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Check your connection and try again. Your commits are safe.
        </p>
        {onRetry && (
          <Button className="mt-4" onClick={onRetry}>
            Reload wrapped
          </Button>
        )}
      </Card>
    )
  } else {
    const storyNames = ['Opening', 'Effort', 'Skills', 'Best day']
    body = (
      <div className="mx-auto grid w-full max-w-5xl min-w-0 gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
        <div className="mx-auto flex w-full max-w-[420px] min-w-0 flex-col">
          {/* Progress (outside artwork) */}
          <div className="mb-4 flex w-full items-center gap-2" aria-label={`Story ${index + 1} of ${total}`}>
            {STORY_IDS.map((id, i) => {
              const active = i === index
              const done = i < index
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to story ${i + 1}: ${storyNames[i]}`}
                  aria-current={active ? 'step' : undefined}
                  className="group relative h-11 min-w-0 flex-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="absolute inset-x-0 top-1/2 block h-1 -translate-y-1/2 overflow-hidden rounded-full bg-border-strong/60">
                    <span
                      className={`block h-full rounded-full bg-ink ${reducedMotion ? '' : 'transition-[width] duration-300 ease-out'}`}
                      style={{ width: done || active ? '100%' : '0%' }}
                    />
                  </span>
                  <span className="sr-only">{storyLabel(id, activeSummary)}</span>
                </button>
              )
            })}
          </div>

          {/* Artwork frame (artwork only; controls outside) */}
          <div
            ref={frameRef}
            className="relative w-full min-w-0 overflow-hidden bg-surface-2 shadow-popover touch-pan-y select-none"
            style={{ aspectRatio: `${POSTER_W} / ${POSTER_H}` }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
          >
            <div
              className="absolute left-0 top-0 origin-top-left"
              style={{
                width: POSTER_W,
                height: POSTER_H,
                transform: `scale(${scale})`,
              }}
            >
              <div
                key={story}
                style={reducedMotion ? undefined : { animation: 'wrapped-fade 220ms ease-out' }}
              >
                <WrappedArtwork story={story} summary={activeSummary} username={username} />
              </div>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {storyLabel(story, activeSummary)}
          </p>

          {/* Controls (outside artwork) */}
          <div className="mt-4 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
            <Button
              variant="secondary"
              onClick={goPrev}
              disabled={index === 0}
              aria-label="Previous story"
              className="w-full min-w-0 justify-center px-3 sm:min-w-[112px] sm:px-4"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Previous</span>
            </Button>

            <span className="px-1 text-center text-sm tabular-nums text-muted" aria-hidden="true">
              {index + 1} / {total}
            </span>

            <Button
              variant="secondary"
              onClick={goNext}
              disabled={index === total - 1}
              aria-label="Next story"
              className="w-full min-w-0 justify-center px-3 sm:min-w-[112px] sm:px-4"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Story context / actions (outside artwork) */}
        <div className="min-w-0 lg:pt-8">
          <p className="text-[0.8125rem] font-medium tracking-[0.14em] text-muted uppercase">
            Story {index + 1} of {total}
          </p>
          <h2 className="mt-3 font-display text-[2rem] leading-[1.05] font-semibold tracking-tight text-ink sm:text-[2.5rem]">
            {storyNames[index]}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            {storyLabel(story, activeSummary)}
          </p>

          <div className="mt-8 space-y-3 border-t border-border pt-6">
            <Button
              onClick={() => downloadStory(story)}
              loading={exporting === story}
              disabled={Boolean(exporting) && exporting !== story}
              fullWidth
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Download story
            </Button>
            <Button
              variant="secondary"
              onClick={downloadAll}
              loading={exporting === 'all'}
              disabled={Boolean(exporting) && exporting !== 'all'}
              fullWidth
            >
              Download all
            </Button>
            {isOwner && !isSample ? (
              <Link
                to="/focus"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-input border border-border bg-transparent px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Start focus
              </Link>
            ) : null}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            PNG, 1080×1920. The artwork only.
          </p>
          {exportError ? (
            <p role="alert" className="mt-2 text-sm text-danger">
              {exportError}
            </p>
          ) : null}

          {isSample && (
            <p className="mt-6 text-sm text-muted">
              This is a sample recap.{' '}
              <Link to="/today" className="text-indigo underline underline-offset-2">Create your own</Link>.
            </p>
          )}

          <div className="mt-8 hidden sm:block">
            <div className="grid grid-cols-4 gap-2">
              {STORY_IDS.map((id, i) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to story ${i + 1}: ${storyNames[i]}`}
                  aria-current={i === index ? 'true' : undefined}
                  className={`min-h-11 rounded-input border px-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    i === index
                      ? 'border-ink bg-ink text-[var(--bg)]'
                      : 'border-border bg-transparent text-muted hover:border-border-strong hover:text-ink'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">Jump to a story.</p>
          </div>
        </div>

        {/* Offscreen full-size artworks for export (not the scaled preview). */}
        <div
          aria-hidden="true"
          style={{ position: 'fixed', left: -20000, top: 0, width: POSTER_W, height: POSTER_H, overflow: 'hidden', pointerEvents: 'none', opacity: 0 }}
        >
          {STORY_IDS.map((storyId) => (
            <div
              key={storyId}
              ref={(node) => {
                if (node) exportRefs.current[storyId] = node
              }}
              style={{ width: POSTER_W, height: POSTER_H }}
            >
              <WrappedArtwork story={storyId} summary={activeSummary} username={username} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 space-y-6 overflow-x-clip">
      <div className="lg:hidden">
        <ProgressSwitch />
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {backHref ? (
            <button
              type="button"
              onClick={() => navigate(backHref)}
              className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-input px-2 text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Close
            </button>
          ) : null}
          <h1 className="mt-2 text-headline font-semibold text-ink">Wrapped</h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
            A shareable record of what you actually built.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PeriodPicker period={period} onChange={onPeriodChange} />
        </div>
      </div>
      {body}
    </div>
  )
}

export default WrappedView
