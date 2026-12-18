import { useState } from 'react'
import Button from '../ui/Button'
import FormDialog from '../ui/FormDialog'
import Input from '../ui/Input'

const SkillFormDialog = ({ isOpen, onClose, skill, onSubmit, busy }) => {
  const [name, setName] = useState(skill?.name ?? '')
  const [error, setError] = useState('')
  const isRename = Boolean(skill)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const result = await onSubmit(name.trim())
    if (result?.ok) {
      onClose()
    } else {
      setError(result?.error || 'That skill could not be saved. Try again.')
    }
  }

  return (
    <FormDialog
      isOpen={isOpen}
      onClose={onClose}
      title={isRename ? 'Rename skill' : 'Create skill'}
      description={
        isRename
          ? 'Give this tag a clearer name. Past commits keep their XP.'
          : 'Add a tag for a technology you want to level up.'
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          label="Skill name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. TypeScript"
          maxLength={40}
          required
          autoFocus
          data-autofocus
          error={error}
        />
        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !name.trim()}>
            {isRename ? 'Save skill' : 'Create skill'}
          </Button>
        </div>
      </form>
    </FormDialog>
  )
}

export default SkillFormDialog
