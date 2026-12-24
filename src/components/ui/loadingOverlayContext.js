import { createContext, useContext, useEffect, useState } from 'react'

export const LoadingOverlayContext = createContext(null)

export const LABEL_RANK = {
  'Signing you in…': 4,
  'Checking your session…': 3,
  'Loading your workspace…': 2,
}

let nextSignalId = 0

export function useLoadingOverlaySignal(active, label = 'Loading…') {
  const register = useContext(LoadingOverlayContext)
  const [id] = useState(() => ++nextSignalId)

  useEffect(() => {
    if (!active || !register) return undefined
    return register(id, label)
  }, [active, label, id, register])
}
