import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../app/useAuth'
import { LoadingError } from '../components/ui/LoadingError'
import { LoadingOverlaySignal } from '../components/ui/LoadingOverlay'
import { usePageTitle } from '../lib/usePageTitle'
import { consumeAuthReturnTo } from '../lib/authReturnTo'

const AuthCallback = () => {
  usePageTitle('Signing in · LevelGit')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { session, profile, profileError, loading, profileLoading } = useAuth()
  const code = searchParams.get('code')
  const errorDescription = searchParams.get('error_description') || searchParams.get('error')
  const [exchanging, setExchanging] = useState(() => Boolean(code))
  const [exchangeError, setExchangeError] = useState(false)
  const navigationHandled = useRef(false)

  useEffect(() => {
    if (!code || session) return undefined
    let active = true
    const timeoutId = window.setTimeout(() => {
      if (active) setExchangeError(true)
    }, 20000)
    supabase.auth
      .exchangeCodeForSession(code)
      .catch((error) => {
        console.error('Failed to exchange auth code:', error)
        if (active) setExchangeError(true)
      })
      .finally(() => {
        window.clearTimeout(timeoutId)
        if (active) setExchanging(false)
      })
    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [code, session])

  const exchangePending = Boolean(code) && !session && exchanging

  useEffect(() => {
    if (loading || exchangePending || exchangeError || navigationHandled.current) return

    if (!session) {
      navigate('/login', {
        replace: true,
        state: { error: errorDescription || 'Sign-in link is invalid or expired. Try again.' },
      })
      return
    }

    if (profileLoading && !profile && !profileError) return

    if (!profile) {
      navigationHandled.current = true
      navigate('/onboarding', { replace: true })
      return
    }

    navigationHandled.current = true
    const destination = profile.onboarded ? consumeAuthReturnTo() : null
    navigate(destination || (profile.onboarded ? '/today' : '/onboarding'), { replace: true })
  }, [
    loading,
    exchangePending,
    session,
    profile,
    profileLoading,
    profileError,
    errorDescription,
    exchangeError,
    navigate,
  ])

  if (exchangeError) {
    return (
      <LoadingError
        fullScreen
        title="Sign-in could not finish."
        message="Check your connection and try again."
        onRetry={() => window.location.reload()}
      />
    )
  }

  return <LoadingOverlaySignal label="Signing you in…" />
}

export default AuthCallback
