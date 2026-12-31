import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, Download, RefreshCw } from 'lucide-react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import CopyButton from '../ui/CopyButton'
import Skeleton from '../ui/Skeleton'
import WrappedPoster from './WrappedPoster'
import ProgressSwitch from '../layout/ProgressSwitch'
import { WRAPPED_PERIODS } from '../../lib/wrapped'

const POSTER_W = 1080
const POSTER_H = 1920
const STORY_COUNT = 4
const STORY_NAMES = ['Your progress', 'You showed up', 'You grew', 'Keep building']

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
            <span className="flex min-h-10 items-center rounded-input px-4 text-sm font-medium text-muted transition-colors peer-checked:bg-surface peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              This {config.label.toLowerCase()}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function saveDataUrl(dataUrl, filename) {
  const link = document.createElement('a')
  link.download = filename
  link.href = dataUrl
  link.click()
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
}) => {
  const posterRefs = useRef([])
  const previewFrameRef = useRef(null)
  const navigate = useNavigate()
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')
  const [previewScale, setPreviewScale] = useState(0.35)
  const [storyIndex, setStoryIndex] = useState(0)

  useEffect(() => {
    const frame = previewFrameRef.current
    if (!frame) return
    const update = () => {
      const width = frame.clientWidth
      if (width > 0) setPreviewScale(width / POSTER_W)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [isLoading, error, summary])

  useEffect(() => {
    setStoryIndex(0)
  }, [period])

  const renderStoryPng = async (index) => {
    const node = posterRefs.current[index]
    if (!node) throw new Error('Story preview is not ready.')
    if (document.fonts?.ready) await document.fonts.ready
    const { toPng } = await import('html-to-image')
    return toPng(node, {
      cacheBust: true,
      pixelRatio: 2,
      width: POSTER_W,
      height: POSTER_H,
      canvasWidth: POSTER_W * 2,
      canvasHeight: POSTER_H * 2,
      backgroundColor: index === 1 || index === 2 ? '#0B0C0E' : '#F6F5F1',
      style: { transform: 'none', margin: '0' },
    })
  }

  const downloadStory = async (index) => {
    setExportError('')
    setExporting(true)
    try {
      const dataUrl = await renderStoryPng(index)
      saveDataUrl(dataUrl, `levelgit-${username}-wrapped-${period}-${index + 1}.png`)
    } catch (caught) {
      console.error('Wrapped story export failed:', caught)
      setExportError('This story could not be exported. Try again.')
    } finally {
      setExporting(false)
    }
  }

  const downloadCollage = async () => {
    setExportError('')
    setExporting(true)
    try {
      const images = await Promise.all(Array.from({ length: STORY_COUNT }, (_, index) => renderStoryPng(index)))
      const canvas = document.createElement('canvas')
      canvas.width = POSTER_W * 2
      canvas.height = POSTER_H * 2
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas is unavailable.')
      const loadedImages = await Promise.all(images.map((src) => new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = reject
        image.src = src
      })))
      loadedImages.forEach((image, index) => {
        const x = (index % 2) * POSTER_W
        const y = Math.floor(index / 2) * POSTER_H
        context.drawImage(image, x, y, POSTER_W, POSTER_H)
      })
      saveDataUrl(canvas.toDataURL('image/png'), `levelgit-${username}-wrapped-${period}-all.png`)
    } catch (caught) {
      console.error('Wrapped collage export failed:', caught)
      setExportError('The four-story collage could not be exported. Try again.')
    } finally {
      setExporting(false)
    }
  }

  let body
  if (isLoading) {
    body = (
      <div className="space-y-5" role="status" aria-label="Loading wrapped">
        <Skeleton className="mx-auto aspect-[9/16] w-full max-w-[420px] rounded-card" />
        <Skeleton className="mx-auto h-12 w-64 rounded-input" />
      </div>
    )
  } else if (error) {
    body = (
      <Card className="max-w-lg p-6">
        <h2 className="text-lg font-semibold text-ink">Wrapped could not load</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">Check your connection and try again. Your commits are safe.</p>
        {onRetry && <Button className="mt-4" onClick={onRetry}><RefreshCw className="h-4 w-4" aria-hidden="true" />Reload wrapped</Button>}
      </Card>
    )
  } else {
    body = (
      <div className="grid min-w-0 gap-6 pb-safe lg:grid-cols-[minmax(0,420px)_minmax(0,300px)] lg:items-start lg:justify-center">
        <div className="mx-auto w-full min-w-0 max-w-[420px]">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink">{STORY_NAMES[storyIndex]}</p>
            <p className="text-xs tabular-nums text-muted">{storyIndex + 1} of {STORY_COUNT}</p>
          </div>
          <div
            ref={previewFrameRef}
            className="relative w-full max-w-full min-w-0 overflow-hidden rounded-[24px] border border-border shadow-popover"
            style={{ height: Math.round(POSTER_H * previewScale) }}
            aria-label={`Wrapped story preview: ${STORY_NAMES[storyIndex]}`}
          >
            <div className="absolute left-0 top-0" style={{ width: POSTER_W, height: POSTER_H, transform: `scale(${previewScale})`, transformOrigin: 'top left' }}>
              <WrappedPoster
                ref={(node) => { posterRefs.current[storyIndex] = node }}
                username={username}
                displayName={displayName}
                summary={summary}
                storyIndex={storyIndex}
              />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <Button variant="secondary" onClick={() => setStoryIndex((value) => Math.max(0, value - 1))} disabled={storyIndex === 0}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />Previous
            </Button>
            <div className="flex items-center gap-2" aria-label="Choose story">
              {STORY_NAMES.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setStoryIndex(index)}
                  aria-label={`Show story ${index + 1}: ${name}`}
                  aria-current={storyIndex === index ? 'step' : undefined}
                  className={`h-2.5 rounded-full transition-all ${storyIndex === index ? 'w-7 bg-accent' : 'w-2.5 bg-border-strong hover:bg-muted'}`}
                />
              ))}
            </div>
            <Button variant="secondary" onClick={() => setStoryIndex((value) => Math.min(STORY_COUNT - 1, value + 1))} disabled={storyIndex === STORY_COUNT - 1}>
              Next<ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-3 text-center text-xs text-muted">Each story exports as a full-resolution 1080 × 1920 PNG.</p>
        </div>

        <Card as="aside" padded={false} className="p-5">
          <h2 className="text-base font-semibold text-ink">Share your Wrapped</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">Download each story separately or save the complete four-story collage.</p>
          <div className="mt-4 flex flex-col gap-2">
            <Button onClick={downloadCollage} loading={exporting} fullWidth>
              <Download className="h-4 w-4" aria-hidden="true" />Download all 4 as collage
            </Button>
            <Button variant="secondary" onClick={() => downloadStory(storyIndex)} disabled={exporting} fullWidth>
              <Download className="h-4 w-4" aria-hidden="true" />Download current story
            </Button>
            <div className="my-2 border-t border-border" />
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Individual stories</p>
            {STORY_NAMES.map((name, index) => (
              <div key={name} className="flex items-center justify-between gap-3">
                <button type="button" onClick={() => setStoryIndex(index)} className="min-h-10 min-w-0 flex-1 truncate text-left text-sm font-medium text-ink hover:text-accent">
                  {String(index + 1).padStart(2, '0')} · {name}
                </button>
                <button type="button" onClick={() => downloadStory(index)} disabled={exporting} aria-label={`Download ${name}`} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-input text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-50">
                  <Download className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
            <CopyButton value={shareUrl} label="Copy Wrapped link" className="mt-2 w-full justify-center" />
            {isSample && <Link to="/today" className="mt-1 inline-flex min-h-11 items-center justify-center rounded-input px-4 text-sm font-medium text-indigo hover:underline">Create your own</Link>}
          </div>
          {exportError && <p role="alert" className="mt-3 text-sm text-danger">{exportError}</p>}
        </Card>

        <div aria-hidden="true" className="pointer-events-none fixed left-[-12000px] top-0 flex flex-col" style={{ width: POSTER_W }}>
          {STORY_NAMES.map((name, index) => (
            <WrappedPoster
              key={name}
              ref={(node) => { posterRefs.current[index] = node }}
              username={username}
              displayName={displayName}
              summary={summary}
              storyIndex={index}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 space-y-6 overflow-x-clip">
      <div className="lg:hidden"><ProgressSwitch /></div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {backHref && (
            <button type="button" onClick={() => navigate(backHref)} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-input px-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />Back
            </button>
          )}
          <h1 className="mt-2 text-headline font-semibold text-ink">Wrapped</h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">A shareable record of what you actually built.</p>
        </div>
        <PeriodPicker period={period} onChange={onPeriodChange} />
      </div>
      {body}
    </div>
  )
}

export default WrappedView
