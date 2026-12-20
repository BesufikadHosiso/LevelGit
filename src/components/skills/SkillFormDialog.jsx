import { useState } from 'react'
import Button from '../ui/Button'
import FormDialog from '../ui/FormDialog'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { LEVEL_LABELS, xpForLevelStart } from '../../lib/levels'

const START_LEVEL_OPTIONS = LEVEL_LABELS.map((label, index) => ({
  value: String(index + 1),
  label: `Level ${index + 1} · ${label}`,
}))

const SkillFormDialog = ({ isOpen, onClose, skill, onSubmit, busy }) => {
  const [name, setName] = useState(skill?.name ?? '')
  const [startLevel, setStartLevel] = useState('1')
  const [error, setError] = useState('')
  const isRename = Boolean(skill)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const result = await onSubmit({
      name: name.trim(),
      startLevel: isRename ? 1 : Number(startLevel),
    })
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
          ? 'Give this tag a clearer name. XP comes from the commits you log.'
          : 'Add a skill you want to track. XP comes from commits you log, not from creating the skill.'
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
        {!isRename && (
          <Select
            label="Starting level"
            value={startLevel}
            onChange={(event) => setStartLevel(event.target.value)}
            options={START_LEVEL_OPTIONS}
            hint={`New skills usually start at Level 1. A higher starting level only sets a baseline (${xpForLevelStart(Number(startLevel))} XP) and does not count as logged work.`}
          />
        )}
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
