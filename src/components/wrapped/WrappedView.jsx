import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, RefreshCw } from 'lucide-react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import CopyButton from '../ui/CopyButton'
import Skeleton from '../ui/Skeleton'
import WrappedPoster from './WrappedPoster'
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
  const navigate = useNavigate()
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')

  const downloadPoster = async () => {
    const node = posterRef.current
    if (!node) return
    setExportError('')
    setExporting(true)
    try {
      const { toPng } = await import('html-to-image')
      const surface = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim()
      
      // Create a temporary clone for a clean export without UI artifacts/constraints
      const clone = node.cloneNode(true)
      clone.style.position = 'absolute'
      clone.style.top = '0'
      clone.style.left = '0'
      clone.style.zIndex = '-1'
      clone.style.width = '1080px'
      clone.style.height = '1350px'
      clone.style.maxWidth = 'none'
      clone.style.opacity = '1'
      clone.style.visibility = 'visible'
      document.body.appendChild(clone)
      
      const pixelRatio = 1
      const dataUrl = await toPng(clone, {
        cacheBust: true,
        pixelRatio,
        backgroundColor: surface || undefined,
        style: {
          transform: 'none',
          boxShadow: 'none',
        }
      })
      
      document.body.removeChild(clone)
      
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
        <Skeleton className="mx-auto aspect-[4/5] w-full max-w-xl rounded-card" />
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
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start pb-safe">
        <div className="mx-auto w-full max-w-xl">
          <WrappedPoster
            ref={posterRef}
            username={username}
            displayName={displayName}
            summary={summary}
          />
        </div>

        <Card as="aside" padded={false} className="p-5">
          <h2 className="text-base font-semibold text-ink">Share this recap</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Export the 4:5 poster, or send the same view as a link.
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
    <div className="mx-auto w-full max-w-5xl space-y-6">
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
        <PeriodPicker period={period} onChange={onPeriodChange} />
      </div>
      {body}
    </div>
  )
}

export default WrappedView
