import { useState } from 'react'
import Button from '../../ui/Button'
import FormDialog from '../../ui/FormDialog'
import Input from '../../ui/Input'

/** Edit title and description for a custom path. */
const PathEditSheet = ({ isOpen, path, saving = false, onClose, onSave }) => {
  const [title, setTitle] = useState(() => path?.title ?? '')
  const [description, setDescription] = useState(() => path?.description ?? '')
  const [errors, setErrors] = useState({})

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!title.trim()) nextErrors.title = 'Give the path a title.'
    else if (title.trim().length > 120) nextErrors.title = 'Keep the title under 120 characters.'
    if (description.trim().length > 1000) {
      nextErrors.description = 'Keep the description under 1,000 characters.'
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    const result = await onSave({ title, description })
    if (result?.ok) onClose()
  }

  return (
    <FormDialog
      isOpen={isOpen ?? true}
      onClose={onClose}
      sheetOnMobile
      title="Edit path"
      description="Only custom paths can be renamed."
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input
          label="Path title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            setErrors((current) => ({ ...current, title: undefined }))
          }}
          error={errors.title}
          maxLength={120}
          autoFocus
          data-autofocus
        />
        <Input
          label="Description"
          textarea
          rows={3}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value)
            setErrors((current) => ({ ...current, description: undefined }))
          }}
          error={errors.description}
          placeholder="What does finishing this path mean?"
          maxLength={1000}
        />
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button variant="ghost" fullWidth onClick={onClose} className="sm:w-auto">
            Cancel
          </Button>
          <Button type="submit" fullWidth loading={saving} className="sm:w-auto">
            Save path
          </Button>
        </div>
      </form>
    </FormDialog>
  )
}

export default PathEditSheet
