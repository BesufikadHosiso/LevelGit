import { useState } from 'react'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { passwordChangeBlockedUntil } from '../../lib/passwordChange'
import { supabase } from '../../lib/supabase'

function passwordErrorMessage(error) {
  const message = String(error?.message || '').toLowerCase()
  if (/fetch|network|offline/.test(message)) return 'Connection problem. Check your internet and try again.'
  if (/rate.?limit|too many|429/.test(message)) return 'Too many attempts. Wait a little, then try again.'
  if (/same|different.*password|previous password/.test(message)) return 'Choose a password you have not used before.'
  if (/weak password|password.*too weak|password.*strength/.test(message)) return 'Choose a stronger password with at least 8 characters.'
  return 'Password could not be updated. Try again.'
}

export default function PasswordSettings() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const save = async (event) => {
    event.preventDefault()
    if (busy) return
    setError(''); setSuccess('')
    if (password.length < 8) return setError('Choose a password with at least 8 characters.')
    if (password !== confirm) return setError('Passwords do not match.')
    setBusy(true)
    try {
      const { data, error: rpcError } = await supabase.rpc('password_change_allowed_at')
      if (rpcError) throw rpcError
      const blockedUntil = passwordChangeBlockedUntil(data)
      if (blockedUntil) {
        setError(`You can change your password after ${blockedUntil.toLocaleString()}.`)
        return
      }
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        if (/same|different.*password|previous password/i.test(updateError.message || '')) {
          throw new Error('Choose a password you have not used before.')
        }
        throw updateError
      }
      setPassword(''); setConfirm(''); setSuccess('Password updated.')
    } catch (caught) {
      setError(passwordErrorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-base font-semibold text-ink">Password</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">Set or update the password for your account.</p>
      <form onSubmit={save} className="mt-5 max-w-lg space-y-4">
        <div className="relative">
          <Input label="New password" type={show ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} hint="8 characters or more" className="pr-16" />
          <button type="button" onClick={() => setShow((value) => !value)} className="absolute bottom-0 right-3 min-h-11 text-sm text-muted focus-visible:outline-2 focus-visible:outline-accent">{show ? 'Hide' : 'Show'}</button>
        </div>
        <Input label="Confirm password" type={show ? 'text' : 'password'} autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        {success && <p role="status" className="text-sm text-moss">{success}</p>}
        <Button type="submit" loading={busy} disabled={busy}>Save password</Button>
      </form>
    </Card>
  )
}
