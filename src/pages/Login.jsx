import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Brand, { LogoMark } from '../components/layout/Brand'
import SkipLink from '../components/ui/SkipLink'
import Input from '../components/ui/Input'
import EmailCodeInput from '../components/auth/EmailCodeInput'
import Button from '../components/ui/Button'
import { supabase, APP_URL } from '../lib/supabase'
import { saveAuthReturnTo } from '../lib/authReturnTo'
import { usePageTitle } from '../lib/usePageTitle'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const AUTH_STEP_KEY = 'levelgit-email-code-step'
const AUTH_EMAIL_KEY = 'levelgit-email-code-address'
const AUTH_SENT_AT_KEY = 'levelgit-email-code-sent-at'
const RESEND_DELAY_MS = 60_000

function readPendingCode() {
  try {
    const email = window.sessionStorage.getItem(AUTH_EMAIL_KEY) || ''
    const sentAt = Number(window.sessionStorage.getItem(AUTH_SENT_AT_KEY)) || 0
    const step = window.sessionStorage.getItem(AUTH_STEP_KEY)
    return step === 'code' && EMAIL_PATTERN.test(email) && sentAt
      ? { email, sentAt }
      : null
  } catch {
    return null
  }
}

function savePendingCode(email, sentAt) {
  try {
    window.sessionStorage.setItem(AUTH_STEP_KEY, 'code')
    window.sessionStorage.setItem(AUTH_EMAIL_KEY, email)
    window.sessionStorage.setItem(AUTH_SENT_AT_KEY, String(sentAt))
  } catch {
    // Authentication still works when session storage is unavailable.
  }
}

function clearPendingCode() {
  try {
    window.sessionStorage.removeItem(AUTH_STEP_KEY)
    window.sessionStorage.removeItem(AUTH_EMAIL_KEY)
    window.sessionStorage.removeItem(AUTH_SENT_AT_KEY)
  } catch {
    // Nothing to clean up.
  }
}

function friendlyAuthError(error, action = 'verify') {
  const message = String(error?.message || '').toLowerCase()
  if (/rate.?limit|too many|429/.test(message)) {
    return 'Too many attempts. Wait a little, then try again.'
  }
  if (/invalid|expired|token|otp/.test(message) && action === 'verify') {
    return 'That code is wrong or expired.'
  }
  if (/fetch|network|offline|failed to fetch/.test(message)) {
    return 'Connection problem. Check your internet and try again.'
  }
  return action === 'send'
    ? 'We could not send your code. Check the email address and try again.'
    : 'We could not verify that code. Please try again.'
}

const Login = () => {
  usePageTitle('Sign in · LevelGit')
  const location = useLocation()
  const pending = useRef(readPendingCode())
  const verifyLock = useRef(false)
  const lastAutoAttemptRef = useRef('')
  const codeInputRef = useRef(null)
  const verifyTimerRef = useRef(null)
  const [email, setEmail] = useState(pending.current?.email || '')
  const [step, setStep] = useState(pending.current ? 'code' : 'welcome')
  const [sentAt, setSentAt] = useState(pending.current?.sentAt || 0)
  const [now, setNow] = useState(Date.now())
  const [code, setCode] = useState('')
  const [status, setStatus] = useState('idle')
  const [githubLoading, setGithubLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(location.state?.error || '')

  const resendSeconds = Math.max(0, Math.ceil((RESEND_DELAY_MS - (now - sentAt)) / 1000))
  const busy = status === 'sending' || status === 'verifying'

  useEffect(() => {
    if (step !== 'code') return undefined
    const interval = window.setInterval(() => setNow(Date.now()), 250)
    const focusTimer = window.setTimeout(() => codeInputRef.current?.focus(), 60)
    return () => {
      window.clearInterval(interval)
      window.clearTimeout(focusTimer)
    }
  }, [step])

  useEffect(() => () => {
    if (verifyTimerRef.current) window.clearTimeout(verifyTimerRef.current)
  }, [])

  const verifyCode = useCallback(async (candidate = code) => {
    const token = candidate.replace(/\s/g, '')
    if (token.length !== 6 || verifyLock.current) return
    verifyLock.current = true
    lastAutoAttemptRef.current = token
    setStatus('verifying')
    setError('')
    setMessage('')
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email',
      })
      if (verifyError) {
        setError(friendlyAuthError(verifyError))
        window.requestAnimationFrame(() => {
          codeInputRef.current?.focus()
          codeInputRef.current?.select()
        })
        setStatus('idle')
        verifyLock.current = false
        return
      }
      clearPendingCode()
      setStatus('success')
      setMessage('Code verified. Continuing…')
    } catch (caught) {
      setError(friendlyAuthError(caught))
      setStatus('idle')
      verifyLock.current = false
      window.requestAnimationFrame(() => codeInputRef.current?.focus())
    }
  }, [code, email])

  useEffect(() => {
    if (step !== 'code' || code.length !== 6 || status !== 'idle' || lastAutoAttemptRef.current === code) return undefined
    verifyTimerRef.current = window.setTimeout(() => {
      lastAutoAttemptRef.current = code
      verifyCode(code)
    }, 250)
    return () => {
      if (verifyTimerRef.current) window.clearTimeout(verifyTimerRef.current)
    }
  }, [code, step, status, verifyCode])

  const sendCode = async (event) => {
    event?.preventDefault()
    const trimmed = email.trim().toLowerCase()
    setError('')
    setMessage('')
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter a valid email address.')
      return
    }
    setStatus('sending')
    try {
      const { error: sendError } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: { shouldCreateUser: true },
      })
      if (sendError) {
        setError(friendlyAuthError(sendError, 'send'))
        setStatus('idle')
        return
      }
      const timestamp = Date.now()
      setEmail(trimmed)
      setSentAt(timestamp)
      setNow(timestamp)
      savePendingCode(trimmed, timestamp)
      setCode('')
      lastAutoAttemptRef.current = ''
      setStep('code')
      setStatus('idle')
    } catch (caught) {
      setError(friendlyAuthError(caught, 'send'))
      setStatus('idle')
    }
  }

  const resendCode = async () => {
    if (resendSeconds > 0 || busy) return
    setError('')
    setMessage('')
    setStatus('sending')
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'email',
        email,
      })
      if (resendError) {
        setError(friendlyAuthError(resendError, 'send'))
        setStatus('idle')
        return
      }
      const timestamp = Date.now()
      setSentAt(timestamp)
      setNow(timestamp)
      setCode('')
      lastAutoAttemptRef.current = ''
      savePendingCode(email, timestamp)
      setMessage('New code sent.')
      setStatus('idle')
    } catch (caught) {
      setError(friendlyAuthError(caught, 'send'))
      setStatus('idle')
    }
  }

  const changeEmail = () => {
    if (verifyTimerRef.current) window.clearTimeout(verifyTimerRef.current)
    clearPendingCode()
    verifyLock.current = false
    setStep('welcome')
    setStatus('idle')
    setCode('')
    lastAutoAttemptRef.current = ''
    setSentAt(0)
    setError('')
    setMessage('')
  }

  const handleGithub = async () => {
    setError('')
    setGithubLoading(true)
    const destination = location.state?.from
    if (destination) saveAuthReturnTo(destination)
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: `${APP_URL}/auth/callback` },
      })
      if (oauthError) {
        setGithubLoading(false)
        setError(friendlyAuthError(oauthError, 'send'))
      }
    } catch (caught) {
      setGithubLoading(false)
      setError(friendlyAuthError(caught, 'send'))
    }
  }

  return (
    <div className="login-page relative flex min-h-dvh flex-col overflow-hidden bg-bg text-ink">
      <SkipLink targetId="login-main" />
      <div className="login-stair" aria-hidden="true">
        <LogoMark className="h-full w-full" />
      </div>

      <main id="login-main" className="relative z-10 mx-auto flex w-full max-w-[440px] flex-1 flex-col px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8 sm:px-8 sm:pt-12 lg:justify-center lg:py-16">
        <div className="login-enter login-enter-1 flex justify-center">
          <div className="inline-flex items-center gap-3" aria-label="LevelGit">
            <LogoMark className="h-11 w-11" />
            <span className="font-display text-3xl font-semibold leading-none tracking-[-0.04em] text-ink">LevelGit</span>
          </div>
        </div>

        <section key={step} className="login-step mt-10 w-full sm:mt-12" aria-labelledby="login-heading">
          <header className="login-enter login-enter-2 text-center">
            <h1 id="login-heading" className="font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.045em] text-ink sm:text-[2.5rem]">
              {step === 'code' ? 'Check your email.' : 'Welcome to LevelGit.'}
            </h1>
            <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-muted">
              {step === 'code' ? 'Enter the 6-digit code. It lasts 10 minutes.' : 'Sign in or create your account.'}
            </p>
          </header>

          <div className="login-enter login-enter-3 mt-8">
            {error && (
              <div role="alert" className="mb-5 rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-sm leading-relaxed text-danger">
                {error}
              </div>
            )}
            {message && <p role="status" className="mb-5 text-center text-sm text-moss">{message}</p>}

            {step === 'welcome' ? (
              <div className="space-y-5">
                <Button fullWidth size="lg" loading={githubLoading} disabled={githubLoading || status === 'sending'} onClick={handleGithub}>
                  Use GitHub
                </Button>

                <div className="flex items-center gap-3" aria-hidden="true">
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-xs font-medium text-muted">or</span>
                  <span className="h-px flex-1 bg-border" />
                </div>

                <form onSubmit={sendCode} className="space-y-3" noValidate>
                  <Input
                    label="Email address"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={status === 'sending'}
                  />
                  <Button type="submit" variant="secondary" fullWidth size="lg" loading={status === 'sending'} disabled={status === 'sending'}>
                    Send code
                  </Button>
                </form>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="break-all text-center text-sm font-medium text-ink">{email}</p>
                <EmailCodeInput
                  ref={codeInputRef}
                  value={code}
                  onChange={setCode}
                  disabled={busy || status === 'success'}
                  onClearError={() => {
                    setError('')
                    setMessage('')
                  }}
                />
                <p className="text-center text-sm text-muted">Nothing yet? Check spam.</p>
                <Button fullWidth size="lg" loading={status === 'verifying'} disabled={code.length !== 6 || busy || status === 'success'} onClick={() => verifyCode(code)}>
                  Verify code
                </Button>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <button type="button" onClick={resendCode} disabled={resendSeconds > 0 || busy} className="inline-flex min-h-11 items-center rounded-input font-medium text-muted underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60">
                    {status === 'sending' ? 'Sending…' : resendSeconds > 0 ? `Resend code · 00:${String(resendSeconds).padStart(2, '0')}` : 'Resend code'}
                  </button>
                  <button type="button" onClick={changeEmail} disabled={busy} className="inline-flex min-h-11 items-center rounded-input font-medium text-muted underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60">
                    Change email
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {step === 'welcome' && (
          <p className="login-enter login-enter-4 mt-8 text-center text-sm leading-relaxed text-muted">
            Your journal is private by default.
          </p>
        )}
      </main>
    </div>
  )
}

export default Login
