import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, RefreshCw } from 'lucide-react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import CopyButton from '../ui/CopyButton'
import Skeleton from '../ui/Skeleton'
import WrappedPoster from './WrappedPoster'
import ProgressSwitch from '../layout/ProgressSwitch'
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
            <span className="flex min-h-10 items-center rounded-input px-4 text-sm font-medium text-muted transition-colors peer-checked:bg-surface peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              This {config.label.toLowerCase()}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const POSTER_W = 1080
const POSTER_H = 1920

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
  const posterRef = useRef(null)
  const previewFrameRef = useRef(null)
  const navigate = useNavigate()
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')
  const [previewScale, setPreviewScale] = useState(0.35)

  useEffect(() => {
    const frame = previewFrameRef.current
    if (!frame) return
    const update = () => {
      const width = frame.clientWidth
      if (width > 0) setPreviewScale(width / POSTER_W)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(frame)
    return () => ro.disconnect()
  }, [isLoading, error, summary])

  const downloadPoster = async () => {
    const node = posterRef.current
    if (!node) return
    setExportError('')
    setExporting(true)
    try {
      if (document.fonts?.ready) await document.fonts.ready

      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        width: POSTER_W,
        height: POSTER_H,
        canvasWidth: POSTER_W * 2,
        canvasHeight: POSTER_H * 2,
        backgroundColor: '#0B0D12',
        style: {
          transform: 'none',
          margin: '0',
        },
      })

      const link = document.createElement('a')
      link.download = `levelgit-${username}-wrapped-${period}.png`
      link.href = dataUrl
      link.click()
    } catch (caught) {
      console.error('Wrapped export failed:', caught)
      setExportError('The poster could not be exported. Try again.')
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
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Check your connection and try again. Your commits are safe.
        </p>
        {onRetry && (
          <Button className="mt-4" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Reload wrapped
          </Button>
        )}
      </Card>
    )
  } else {
    body = (
      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,280px)] lg:items-start lg:justify-center pb-safe">
        <div className="mx-auto w-full min-w-0 max-w-[420px]">
          <div
            ref={previewFrameRef}
            className="relative w-full max-w-full min-w-0 overflow-hidden rounded-[24px] border border-border shadow-popover bg-[#0B0D12]"
            style={{ height: Math.round(POSTER_H * previewScale) }}
            aria-label="Wrapped poster preview"
          >
            <div
              className="absolute left-0 top-0"
              style={{
                width: POSTER_W,
                height: POSTER_H,
                transform: `scale(${previewScale})`,
                transformOrigin: 'top left',
              }}
            >
              <WrappedPoster ref={posterRef} username={username} displayName={displayName} summary={summary} />
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-muted">Preview scaled to fit. Export is a full 1080×1920 PNG.</p>
        </div>

        <Card as="aside" padded={false} className="p-5">
          <h2 className="text-base font-semibold text-ink">Share this recap</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Download a crisp 9:16 poster (1080×1920) made for sharing.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Button onClick={downloadPoster} loading={exporting} fullWidth>
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Download PNG
            </Button>
            <CopyButton value={shareUrl} label="Copy link" className="w-full justify-center" />
            {isSample && (
              <Link
                to="/today"
                className="mt-1 inline-flex min-h-11 items-center justify-center rounded-input px-4 text-sm font-medium text-indigo transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Create your own
              </Link>
            )}
          </div>
          {exportError && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {exportError}
            </p>
          )}
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 space-y-6 overflow-x-clip">
      <div className="lg:hidden">
        <ProgressSwitch />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {backHref && (
            <button
              type="button"
              onClick={() => navigate(backHref)}
              className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-input px-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
          )}
          <h1 className="mt-2 text-headline font-semibold text-ink">Wrapped</h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
            A shareable record of what you actually built.
          </p>
        </div>
        <div className="hidden lg:block">
            <PeriodPicker period={period} onChange={onPeriodChange} />
        </div>
      </div>
      {body}
    </div>
  )
}

export default WrappedView
