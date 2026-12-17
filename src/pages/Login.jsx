import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import PublicShell from '../components/layout/PublicShell'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { supabase, APP_URL } from '../lib/supabase'
import { usePageTitle } from '../lib/usePageTitle'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const Login = () => {
  usePageTitle('Sign in · LevelGit')
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [githubLoading, setGithubLoading] = useState(false)
  const [error, setError] = useState(location.state?.error || '')

  const handleMagicLink = async (event) => {
    event.preventDefault()
    setError('')
    const trimmed = email.trim()
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter a valid email address.')
      return
    }
    setStatus('sending')
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        emailRedirectTo: `${APP_URL}/auth/callback`,
        shouldCreateUser: true,
      },
    })
    if (signInError) {
      setStatus('idle')
      setError(signInError.message)
      return
    }
    setEmail(trimmed)
    setStatus('sent')
  }

  const handleGithub = async () => {
    setError('')
    setGithubLoading(true)
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${APP_URL}/auth/callback` },
    })
    if (oauthError) {
      setGithubLoading(false)
      setError(oauthError.message)
    }
  }

  return (
    <PublicShell>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
        <div className="min-w-0 lg:pt-2">
          <p className="label-mono">Welcome back</p>
          <h1 className="mt-4 font-display text-display text-ink">
            Sign in and keep <span className="text-accent italic">the log going.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            New here? A magic link creates your account automatically. No password to remember,
            and your first commit takes a minute.
          </p>
          <p className="mt-8 hidden max-w-md border-l-2 border-accent pl-4 text-sm leading-relaxed text-muted lg:block">
            Your journal stays private until you choose to make it public. Commits, skills, and
            evidence are yours to keep.
          </p>
        </div>

        <Card className="min-w-0 p-6 sm:p-7">
          {error && status !== 'sent' && (
            <div
              role="alert"
              className="mb-5 rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
            >
              {error}
            </div>
          )}

          {status === 'sent' ? (
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-input border border-moss/25 bg-moss-soft text-moss">
                <MailCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold tracking-tight text-ink">
                Check your inbox
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                We sent a sign-in link to{' '}
                <span className="font-mono break-all text-ink">{email}</span>. Open it on this
                device to finish signing in.
              </p>
              <Button
                variant="secondary"
                fullWidth
                className="mt-5"
                onClick={() => {
                  setStatus('idle')
                  setError('')
                }}
              >
                Use a different email
              </Button>
            </div>
          ) : (
            <>
              <form onSubmit={handleMagicLink} className="space-y-4" noValidate>
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={status === 'sending'}
                />
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  loading={status === 'sending'}
                  disabled={status === 'sending'}
                >
                  Send magic link
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="label-mono">or</span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <Button
                variant="secondary"
                fullWidth
                size="lg"
                loading={githubLoading}
                disabled={githubLoading}
                onClick={handleGithub}
              >
                {!githubLoading && (
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                  </svg>
                )}
                Continue with GitHub
              </Button>
            </>
          )}
        </Card>
      </div>
    </PublicShell>
  )
}

export default Login
