import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { clearRecoveryPending, markRecoveryPending } from '../lib/authFlow'
import { AuthContext } from './auth-context'

const EMPTY_RECORD = { userId: null, profile: null, error: null }

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [profileRecord, setProfileRecord] = useState(EMPTY_RECORD)

  const userId = session?.user?.id ?? null
  const profileMatches = Boolean(userId) && profileRecord.userId === userId
  const profile = profileMatches ? profileRecord.profile : null
  const profileError = profileMatches ? profileRecord.error : null
  const profileLoading = Boolean(userId) && !profileMatches

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session ?? null)
      setAuthLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') markRecoveryPending()
      if (event === 'SIGNED_OUT') clearRecoveryPending()
      setSession(nextSession ?? null)
      setAuthLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!userId) return undefined
    let active = true
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error('Failed to load profile:', error)
        setProfileRecord({ userId, profile: error ? null : data, error: error ?? null })
      })
    return () => { active = false }
  }, [userId])

  const refreshProfile = useCallback(async () => {
    if (!userId) return null
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    if (error) {
      console.error('Failed to refresh profile:', error)
      setProfileRecord({ userId, profile: null, error })
      return null
    }
    setProfileRecord({ userId, profile: data, error: null })
    return data
  }, [userId])

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (error) console.error('Sign out failed:', error)
    setProfileRecord(EMPTY_RECORD)
  }, [])

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    profile,
    loading: authLoading,
    profileLoading,
    profileError,
    refreshProfile,
    signOut,
  }), [session, profile, authLoading, profileLoading, profileError, refreshProfile, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
