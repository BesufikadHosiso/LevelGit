import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import AuthSocialButtons from '../components/auth/AuthSocialButtons'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { supabase, APP_URL } from '../lib/supabase'
import { saveAuthReturnTo } from '../lib/authReturnTo'
import { saveSignupEmail } from '../lib/authFlow'
import { usePageTitle } from '../lib/usePageTitle'

function authMessage(error) {
  const message = String(error?.message || '').toLowerCase()
  if (/fetch|network|offline/.test(message)) return 'Connection problem. Check your internet and try again.'
  if (/rate.?limit|too many|429/.test(message)) return 'Too many attempts. Wait a little, then try again.'
  return 'Email or password is incorrect. If you have not set a password, use Forgot password?'
}

export default function Login() {
  usePageTitle('Log in · LevelGit')
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState(location.state?.error || '')
  const [notice, setNotice] = useState(location.state?.notice || '')

  const oauth = async (provider) => {
    if (busy) return
    setError('')
    setBusy(provider)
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
      setError(authMessage(caught))
    }
  }

  const login = async (event) => {
    event.preventDefault()
    if (busy) return
    setError('')
    setNotice('')
    setBusy('password')
    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })
      if (loginError) {
        if (/email not confirmed/i.test(loginError.message || '')) {
          const cleanEmail = email.trim().toLowerCase()
          const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: cleanEmail })
          const retryAfter = /rate.?limit|too many|429/i.test(resendError?.message || '')
          saveSignupEmail(cleanEmail, resendError && !retryAfter ? 0 : Date.now())
          navigate('/signup', {
            replace: true,
            state: {
              email: cleanEmail,
              step: 'code',
              notice: resendError
                ? authMessage(resendError)
                : 'If this email can be used, we’ll send instructions. Check your inbox.',
            },
          })
          return
        }
        throw loginError
      }
      navigate('/today', { replace: true })
    } catch (caught) {
      setError(authMessage(caught))
    } finally {
      setBusy('')
    }
  }

  return (
    <AuthLayout>
      <section aria-labelledby="login-title">
          <h1 id="login-title" className="auth-heading">Welcome back</h1>
          <p className="auth-subtitle">Pick up where you left off.</p>
          <AuthSocialButtons busy={busy} disabled={Boolean(busy)} onGoogle={() => oauth('google')} onGitHub={() => oauth('github')} />
          <div className="my-6 flex items-center gap-4 text-sm text-muted"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
          {notice && <p role="status" className="mb-4 text-sm text-muted">{notice}</p>}
          {error && <p role="alert" className="mb-4 text-sm text-danger">{error}</p>}
          <form onSubmit={login} className="space-y-4">
            <Input label="Email" type="email" name="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            <div>
              <div className="mb-2 flex items-center justify-between gap-4">
                <label htmlFor="login-password" className="text-sm font-medium text-ink">Password</label>
                <Link className="text-sm font-medium text-accent hover:underline" to="/forgot-password">Forgot password?</Link>
              </div>
              <div className="relative">
                <Input id="login-password" type={showPassword ? 'text' : 'password'} name="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="pr-16" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 min-h-11 text-sm text-muted focus-visible:outline-2 focus-visible:outline-accent">{showPassword ? 'Hide' : 'Show'}</button>
              </div>
            </div>
            <Button type="submit" fullWidth size="lg" loading={busy === 'password'} disabled={Boolean(busy)}>Log in</Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">New here? <Link className="font-semibold text-accent hover:underline" to="/signup">Sign up</Link></p>
        </section>
    </AuthLayout>
  )
}
