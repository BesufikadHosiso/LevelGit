import { useCallback, useMemo, useState } from 'react'
import { useIsFetching } from '@tanstack/react-query'
import { useAuth } from '../../app/useAuth'
import { LoadingScreen } from './LoadingScreen'
import { LABEL_RANK, LoadingOverlayContext, useLoadingOverlaySignal } from './loadingOverlayContext'

/**
 * Single owner of the loading overlay. Any loading source can register a
 * signal; one overlay is rendered above the entire app (including nav and
 * sidebars) so slow loads never look frozen or stack duplicate rings.
 */
export function LoadingOverlayProvider({ children }) {
  const [signals, setSignals] = useState(() => new Map())

  const register = useCallback((id, label) => {
    setSignals((current) => new Map(current).set(id, label))
    return () => {
      setSignals((current) => {
        if (!current.has(id)) return current
        const next = new Map(current)
        next.delete(id)
        return next
      })
    }
  }, [])

  const label = useMemo(() => {
    let best = null
    let bestRank = -1
    for (const value of signals.values()) {
      const rank = LABEL_RANK[value] ?? 1
      if (rank >= bestRank) {
        best = value
        bestRank = rank
      }
    }
    return best
  }, [signals])

  return (
    <LoadingOverlayContext.Provider value={register}>
      {children}
      {label && <LoadingScreen label={label} />}
    </LoadingOverlayContext.Provider>
  )
}

/** Registers a signal while mounted (used by Suspense fallbacks). */
export function LoadingOverlaySignal({ label = 'Loading…' }) {
  useLoadingOverlaySignal(true, label)
  return null
}

/** Watches auth/session checks and every TanStack Query fetch across all pages. */
export function GlobalLoadingOverlay() {
  const fetching = useIsFetching() > 0
  const { loading, profileLoading } = useAuth()

  useLoadingOverlaySignal(loading, 'Checking your session…')
  useLoadingOverlaySignal(profileLoading, 'Loading your workspace…')
  useLoadingOverlaySignal(fetching, 'Loading…')

  return null
}
