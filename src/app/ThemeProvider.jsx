import { useCallback, useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './theme-context'

const STORAGE_KEY = 'levelgit-theme'
const VALID_PREFERENCES = new Set(['system', 'light', 'dark'])

function getStoredPreference() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  } catch {
    // localStorage may be unavailable (private mode / blocked storage)
  }
  return 'system'
}

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [preference, setPreferenceState] = useState(getStoredPreference)
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)

  const theme = preference === 'system' ? systemTheme : preference

  // Track OS color-scheme changes only while the user follows the system.
  useEffect(() => {
    if (!window.matchMedia) return undefined
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event) => setSystemTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  // Reflect the resolved theme on <html> for the CSS token switch.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Persist explicit overrides; remove the key when following the system.
  useEffect(() => {
    try {
      if (preference === 'system') {
        window.localStorage.removeItem(STORAGE_KEY)
      } else {
        window.localStorage.setItem(STORAGE_KEY, preference)
      }
    } catch {
      // localStorage may be unavailable (private mode / blocked storage)
    }
  }, [preference])

  // Stay in sync if another tab changes the preference.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== STORAGE_KEY) return
      const next = event.newValue
      setPreferenceState(
        next && VALID_PREFERENCES.has(next) && next !== 'system' ? next : 'system',
      )
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const setPreference = useCallback((next) => {
    setPreferenceState(VALID_PREFERENCES.has(next) ? next : 'system')
  }, [])

  const value = useMemo(
    () => ({ theme, preference, setPreference }),
    [theme, preference, setPreference],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
