import { useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import FormDialog from '../ui/FormDialog'

const CreatePathDialog = ({ isOpen, onClose, onCreate, busy }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [formError, setFormError] = useState('')

  const close = () => {
    setTitle('')
    setDescription('')
    setFormError('')
    onClose()
  }

  return (
    <FormDialog
      isOpen={isOpen}
      onClose={close}
      title="New path"
      description="A blank path you can shape as you go."
      sheetOnMobile
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault()
          setFormError('')
          const result = await onCreate({ title, description })
          if (result?.ok) {
            close()
          } else {
            setFormError(result?.error || 'That path could not be created.')
          }
        }}
      >
        <Input
          label="Title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Ship my first API"
          maxLength={120}
          required
          autoFocus
          data-autofocus
          error={formError}
        />
        <Input
          label="Description"
          textarea
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What does finishing this path mean?"
          maxLength={1000}
        />
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !title.trim()}>
            Create path
          </Button>
        </div>
      </form>
    </FormDialog>
  )
}

export default CreatePathDialog
