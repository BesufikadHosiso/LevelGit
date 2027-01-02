import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Brand from '../components/layout/Brand'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import EmailCodeInput from '../components/auth/EmailCodeInput'
import { supabase, APP_URL } from '../lib/supabase'
import { saveAuthReturnTo } from '../lib/authReturnTo'
import { clearSignupEmail, readSignupEmail, saveSignupEmail, readAuthStorage } from '../lib/authFlow'
import { usePageTitle } from '../lib/usePageTitle'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const WAIT = 60_000

function friendly(error, action) {
  const message = String(error?.message || '').toLowerCase()
  if (/fetch|network|offline/.test(message)) return 'Connection problem. Check your internet and try again.'
  if (/rate.?limit|too many|429/.test(message)) return 'Too many attempts. Wait a little, then try again.'
  if (/password.*(weak|short)|weak password/.test(message)) return 'Choose a stronger password with at least 8 characters.'
  if (action === 'verify') return 'That code is wrong or expired.'
  return 'We could not complete signup. Check your details and try again.'
}

export default function Signup() {
  usePageTitle('Create account · LevelGit')
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState(location.state?.email || readSignupEmail() || '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [step, setStep] = useState(location.state?.step === 'code' || readSignupEmail() ? 'code' : 'form')
  const [code, setCode] = useState('')
  const [sentAt, setSentAt] = useState(() => Number(readAuthStorage('levelgit-signup-sent-at')) || 0)
  const [now, setNow] = useState(Date.now())
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.notice || '')
  const resendIn = Math.max(0, Math.ceil((WAIT - (now - sentAt)) / 1000))

  useEffect(() => {
    if (step !== 'code') return undefined
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [step])

  const oauth = async (provider) => {
    if (busy) return
    setBusy(provider); setError('')
    const destination = location.state?.from
    if (destination) saveAuthReturnTo(destination)
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${APP_URL}/auth/callback` },
      })
      if (oauthError) throw oauthError
    } catch (caught) {
      setBusy('')
      setError(friendly(caught, 'oauth'))
    }
  }

  const createAccount = async (event) => {
    event.preventDefault()
    if (busy) return
    const cleanEmail = email.trim().toLowerCase()
    if (!EMAIL.test(cleanEmail)) return setError('Enter a valid email address.')
    if (password.length < 8) return setError('Choose a password with at least 8 characters.')
    setBusy('signup'); setError(''); setNotice('')
    try {
      const { data, error: signupError } = await supabase.auth.signUp({ email: cleanEmail, password })
      if (signupError) {
        if (/already registered|already exists|user exists/i.test(signupError.message || '')) {
          // Keep the response neutral, but actually request a signup confirmation
          // code so the code screen is not shown without sending anything.
          const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: cleanEmail })
          if (resendError) throw resendError
          const timestamp = Date.now()
          setEmail(cleanEmail); setSentAt(timestamp); setNow(timestamp); setStep('code')
          saveSignupEmail(cleanEmail, timestamp)
          setNotice('If this email can be used, a confirmation code will be sent. Check your inbox.')
          return
        }
        throw signupError
      }
      if (data.session) {
        await supabase.auth.signOut()
        throw new Error('Email confirmation is not enabled. Contact support before creating an account.')
      }
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: cleanEmail })
        if (resendError) throw resendError
      }
      const timestamp = Date.now()
      setEmail(cleanEmail); setSentAt(timestamp); setNow(timestamp); setStep('code')
      saveSignupEmail(cleanEmail, timestamp)
      setNotice('If this email can be used, a confirmation code will be sent. Check your inbox.')
    } catch (caught) {
      setError(friendly(caught, 'signup'))
    } finally {
      setBusy('')
    }
  }

  const verify = async () => {
    if (code.length !== 6 || busy) return
    setBusy('verify'); setError('')
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: code, type: 'signup' })
      if (verifyError) throw verifyError
      clearSignupEmail()
      navigate('/onboarding', { replace: true })
    } catch (caught) {
      setError(friendly(caught, 'verify'))
    } finally {
      setBusy('')
    }
  }

  const resend = async () => {
    if (resendIn > 0 || busy) return
    setBusy('resend'); setError('')
    try {
      const { error: resendError } = await supabase.auth.resend({ type: 'signup', email })
      if (resendError) throw resendError
      const timestamp = Date.now()
      setSentAt(timestamp); setNow(timestamp); saveSignupEmail(email, timestamp)
      setCode(''); setNotice('If this email can be used, a new confirmation code will be sent.')
    } catch (caught) {
      setError(friendly(caught, 'send'))
    } finally {
      setBusy('')
    }
  }

  const changeEmail = () => {
    clearSignupEmail()
    setStep('form'); setCode(''); setPassword(''); setSentAt(0); setError(''); setNotice('')
  }

  return (
    <main className="min-h-dvh bg-bg px-5 py-8 text-ink sm:px-8">
      <div className="mx-auto flex w-full max-w-[400px] flex-col">
        <Brand to="/" />
        <section className="mt-12" aria-labelledby="signup-title">
          <h1 id="signup-title" className="font-display text-4xl font-semibold tracking-tight">{step === 'code' ? 'Check your email.' : 'Create your account.'}</h1>
          <p className="mt-3 text-base text-muted">{step === 'code' ? 'Enter the 6-digit code to confirm your email.' : 'One commit a day starts here.'}</p>
          {notice && <p role="status" className="mt-5 text-sm text-muted">{notice}</p>}
          {error && <p role="alert" className="mt-5 text-sm text-danger">{error}</p>}
          {step === 'form' ? (
            <>
              <div className="mt-8 space-y-3">
                <Button variant="secondary" fullWidth size="lg" loading={busy === 'google'} disabled={Boolean(busy)} onClick={() => oauth('google')}>Continue with Google</Button>
                <Button variant="secondary" fullWidth size="lg" loading={busy === 'github'} disabled={Boolean(busy)} onClick={() => oauth('github')}>Continue with GitHub</Button>
              </div>
              <div className="my-7 flex items-center gap-3 text-sm text-muted"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
            <form onSubmit={createAccount} className="mt-8 space-y-4">
              <Input label="Email" type="email" name="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              <div>
                <label htmlFor="signup-password" className="mb-1.5 block text-sm font-medium text-ink">Password</label>
                <div className="relative">
                  <Input id="signup-password" type={showPassword ? 'text' : 'password'} name="password" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} hint="8 characters or more" className="pr-16" />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 min-h-11 text-sm text-muted focus-visible:outline-2 focus-visible:outline-accent">{showPassword ? 'Hide' : 'Show'}</button>
                </div>
              </div>
              <Button type="submit" fullWidth size="lg" loading={busy === 'signup'} disabled={Boolean(busy)}>Create account</Button>
            </form>
            </>
          ) : (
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
          <p className="mt-7 text-center text-sm text-muted">Already have an account? <Link className="font-semibold text-accent hover:underline" to="/login">Log in</Link></p>
        </section>
      </div>
    </main>
  )
}
