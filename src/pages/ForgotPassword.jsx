import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/layout/Brand'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import EmailCodeInput from '../components/auth/EmailCodeInput'
import { supabase } from '../lib/supabase'
import { clearRecoveryPending, isRecoveryPending, markRecoveryPending, readAuthStorage, writeAuthStorage, removeAuthStorage } from '../lib/authFlow'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const WAIT = 60_000

function friendly(error, action) {
  const message = String(error?.message || '').toLowerCase()
  if (/fetch|network|offline/.test(message)) return 'Connection problem. Check your internet and try again.'
  if (/rate.?limit|too many|429/.test(message)) return 'Too many attempts. Wait a little, then try again.'
  if (action === 'verify') return 'That code is wrong or expired.'
  if (/same|different.*password|previous password/.test(message)) return 'Choose a password you have not used before.'
  return 'We could not complete that step. Please try again.'
}

function allowedAtValue(data) {
  if (typeof data === 'string' || typeof data === 'number') return data
  if (Array.isArray(data)) return allowedAtValue(data[0])
  if (data && typeof data === 'object') return data.allowed_at || data.password_change_allowed_at || data.value || null
  return null
}

export default function ForgotPassword() {
  usePageTitle('Reset password · LevelGit')
  const navigate = useNavigate()
  const { session, loading, refreshProfile } = useAuth()
  const [email, setEmail] = useState(() => readAuthStorage('levelgit-recovery-email') || '')
  const [step, setStep] = useState(() => isRecoveryPending() ? 'password' : readAuthStorage('levelgit-recovery-step') || 'email')
  const [sentAt, setSentAt] = useState(() => Number(readAuthStorage('levelgit-recovery-sent-at')) || 0)
  const [now, setNow] = useState(Date.now())
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const resendIn = Math.max(0, Math.ceil((WAIT - (now - sentAt)) / 1000))

  useEffect(() => {
    if (step !== 'code') return undefined
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [step])

  useEffect(() => {
    if (!loading && isRecoveryPending() && !session) {
      clearRecoveryPending()
      setStep('email')
    }
  }, [session, loading])

  const persist = (nextStep, nextEmail = email, timestamp = sentAt) => {
    writeAuthStorage('levelgit-recovery-step', nextStep)
    writeAuthStorage('levelgit-recovery-email', nextEmail)
    writeAuthStorage('levelgit-recovery-sent-at', timestamp)
  }

  const send = async (event) => {
    event.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    if (!EMAIL.test(cleanEmail)) return setError('Enter a valid email address.')
    setBusy('send'); setError(''); setNotice('')
    try {
      const { error: sendError } = await supabase.auth.resetPasswordForEmail(cleanEmail)
      if (sendError) throw sendError
      const timestamp = Date.now()
      setEmail(cleanEmail); setSentAt(timestamp); setNow(timestamp); setStep('code')
      persist('code', cleanEmail, timestamp)
      setNotice('If an account can be recovered with this email, a code will be sent. Check your inbox.')
    } catch (caught) {
      setError(friendly(caught, 'send'))
    } finally {
      setBusy('')
    }
  }

  const resend = async () => {
    if (resendIn > 0 || busy) return
    setBusy('send'); setError('')
    try {
      const { error: sendError } = await supabase.auth.resetPasswordForEmail(email)
      if (sendError) throw sendError
      const timestamp = Date.now()
      setSentAt(timestamp); setNow(timestamp); setCode(''); persist('code', email, timestamp)
      setNotice('If an account can be recovered with this email, a new code will be sent.')
    } catch (caught) {
      setError(friendly(caught, 'send'))
    } finally {
      setBusy('')
    }
  }

  const verify = async () => {
    if (code.length !== 6 || busy) return
    setBusy('verify'); setError('')
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' })
      if (verifyError) throw verifyError
      markRecoveryPending()
      setStep('password'); persist('password')
      setNotice('Code verified. Set a new password to continue.')
    } catch (caught) {
      setError(friendly(caught, 'verify'))
    } finally {
      setBusy('')
    }
  }

  const savePassword = async (event) => {
    event.preventDefault()
    if (busy) return
    if (password.length < 8) return setError('Choose a password with at least 8 characters.')
    if (password !== confirm) return setError('Passwords do not match.')
    setBusy('save'); setError(''); setNotice('')
    try {
      const { data: allowedData, error: allowedError } = await supabase.rpc('password_change_allowed_at')
      if (allowedError) throw allowedError
      const allowedAt = allowedAtValue(allowedData)
      const allowedTime = allowedAt ? new Date(allowedAt).getTime() : NaN
      if (Number.isFinite(allowedTime) && allowedTime > Date.now()) {
        setError(`You can change your password after ${new Date(allowedTime).toLocaleString()}.`)
        return
      }
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      clearRecoveryPending()
      removeAuthStorage('levelgit-recovery-step')
      removeAuthStorage('levelgit-recovery-email')
      removeAuthStorage('levelgit-recovery-sent-at')
      setNotice('Password saved. Continuing…')
      const updatedProfile = await refreshProfile()
      navigate(updatedProfile?.onboarded ? '/today' : '/onboarding', { replace: true })
    } catch (caught) {
      setError(friendly(caught, 'save'))
    } finally {
      setBusy('')
    }
  }

  const changeEmail = async () => {
    if (isRecoveryPending()) {
      clearRecoveryPending()
      await supabase.auth.signOut()
    }
    removeAuthStorage('levelgit-recovery-step')
    removeAuthStorage('levelgit-recovery-email')
    removeAuthStorage('levelgit-recovery-sent-at')
    setStep('email'); setCode(''); setPassword(''); setConfirm(''); setError(''); setNotice('')
  }

  return (
    <main className="min-h-dvh bg-bg px-5 py-8 text-ink sm:px-8">
      <div className="mx-auto flex w-full max-w-[400px] flex-col">
        <Brand to="/" />
        <section className="mt-12" aria-labelledby="recovery-title">
          <h1 id="recovery-title" className="font-display text-4xl font-semibold tracking-tight">
            {step === 'email' ? 'Reset your password.' : step === 'code' ? 'Check your email.' : 'Set a new password.'}
          </h1>
          <p className="mt-3 text-base text-muted">
            {step === 'email' ? 'Enter your email address.' : step === 'code' ? 'Enter the 6-digit recovery code.' : 'Choose a new password for your account.'}
          </p>
          {notice && <p role="status" className="mt-5 text-sm text-muted">{notice}</p>}
          {error && <p role="alert" className="mt-5 text-sm text-danger">{error}</p>}
          {step === 'email' && (
            <form onSubmit={send} className="mt-8 space-y-4">
              <Input label="Email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              <Button type="submit" fullWidth size="lg" loading={busy === 'send'} disabled={Boolean(busy)}>Send code</Button>
            </form>
          )}
          {step === 'code' && (
            <div className="mt-8 space-y-5">
              <p className="text-sm font-medium text-ink">{email}</p>
              <EmailCodeInput value={code} onChange={setCode} disabled={Boolean(busy)} />
              <Button fullWidth size="lg" loading={busy === 'verify'} disabled={code.length !== 6 || Boolean(busy)} onClick={verify}>Verify code</Button>
              <div className="flex items-center justify-between gap-3 text-sm">
                <button type="button" disabled={resendIn > 0 || Boolean(busy)} onClick={resend} className="min-h-11 text-muted disabled:opacity-60">{resendIn > 0 ? `Resend code · 00:${String(resendIn).padStart(2, '0')}` : 'Resend code'}</button>
                <button type="button" disabled={Boolean(busy)} onClick={changeEmail} className="min-h-11 text-muted">Change email</button>
              </div>
            </div>
          )}
          {step === 'password' && (
            <form onSubmit={savePassword} className="mt-8 space-y-4">
              <div className="relative">
                <Input label="New password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} hint="8 characters or more" className="pr-16" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute bottom-0 right-3 min-h-11 text-sm text-muted focus-visible:outline-2 focus-visible:outline-accent">{showPassword ? 'Hide' : 'Show'}</button>
              </div>
              <Input label="Confirm password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} />
              <Button type="submit" fullWidth size="lg" loading={busy === 'save'} disabled={Boolean(busy)}>Save password</Button>
            </form>
          )}
          <p className="mt-7 text-center text-sm text-muted"><Link className="font-semibold text-accent hover:underline" to="/login">Back to log in</Link></p>
        </section>
      </div>
    </main>
  )
}
