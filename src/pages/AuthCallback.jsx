import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../app/useAuth'
import { FullPageLoader } from '../components/auth/RouteGuards'
import { usePageTitle } from '../lib/usePageTitle'

const AuthCallback = () => {
  usePageTitle('Signing in · LevelGit')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { session, profile, profileError, loading, profileLoading } = useAuth()
  const code = searchParams.get('code')
  const errorDescription = searchParams.get('error_description') || searchParams.get('error')
  const [exchanging, setExchanging] = useState(() => Boolean(code))

  useEffect(() => {
    if (!code || session) return undefined
    let active = true
    supabase.auth
      .exchangeCodeForSession(code)
      .catch((error) => console.error('Failed to exchange auth code:', error))
      .finally(() => {
        if (active) setExchanging(false)
      })
    return () => {
      active = false
    }
  }, [code, session])

  const exchangePending = Boolean(code) && !session && exchanging

  useEffect(() => {
    if (loading || exchangePending) return

    if (!session) {
      navigate('/login', {
        replace: true,
        state: { error: errorDescription || 'Sign-in link is invalid or expired. Try again.' },
      })
      return
    }

    if (profileLoading && !profile && !profileError) return

    if (!profile) {
      navigate('/onboarding', { replace: true })
      return
    }

    navigate(profile.onboarded ? '/today' : '/onboarding', { replace: true })
  }, [
    loading,
    exchangePending,
    session,
    profile,
    profileLoading,
    profileError,
    errorDescription,
    navigate,
  ])

  return (
    <div className="min-h-dvh bg-bg">
      <FullPageLoader label="Signing you in…" />
    </div>
  )
}

export default AuthCallback
