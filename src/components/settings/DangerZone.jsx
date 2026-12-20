import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import FormDialog from '../ui/FormDialog'
import Input from '../ui/Input'
import { useAuth } from '../../app/useAuth'
import { useDeleteAccount } from '../../features/profile/queries'

const DangerZone = () => {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const deleteAccount = useDeleteAccount()
  const [isOpen, setIsOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')

  const onSignOut = async () => {
    await signOut()
    navigate('/', { replace: true })
  }

  const onDelete = async (event) => {
    event.preventDefault()
    if (confirmation !== 'DELETE') return
    setError('')
    try {
      await deleteAccount.mutateAsync()
      setIsOpen(false)
      await signOut()
      navigate('/', { replace: true })
    } catch (caught) {
      setError(caught?.message || 'The account could not be deleted. Try again.')
    }
  }

  const close = () => {
    if (deleteAccount.isPending) return
    setIsOpen(false)
    setConfirmation('')
    setError('')
  }

  return (
    <>
      <Card className="p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Account</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          You can leave at any time, or permanently remove your journal and evidence.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button variant="secondary" onClick={onSignOut}>
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Sign out
          </Button>
          <Button variant="danger" onClick={() => setIsOpen(true)}>
            <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Delete account
          </Button>
        </div>
      </Card>

      <FormDialog
        isOpen={isOpen}
        onClose={close}
        title="Delete account?"
        description="This permanently removes your profile, commits, skills, paths, focus sessions, and avatars. It cannot be undone."
      >
        <form onSubmit={onDelete} className="space-y-4">
          <Input
            label="Type DELETE to confirm"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
            data-autofocus
            hint="Your public profile link will stop working immediately."
          />
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={confirmation !== 'DELETE'} loading={deleteAccount.isPending}>
              Confirm delete
            </Button>
          </div>
        </form>
      </FormDialog>
    </>
  )
}

export default DangerZone
