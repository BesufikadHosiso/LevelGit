import { useId, useState } from 'react'
import { Plus } from 'lucide-react'
import Input from '../ui/Input'
import Button from '../ui/Button'
import Pill from '../ui/Pill'
import { useCreateSkill } from '../../features/skills/queries'

const SkillPicker = ({
  userId,
  skills = [],
  skillsLoading = false,
  value = [],
  onChange,
  error,
  allowCreate = true,
}) => {
  const errorId = useId()
  const [newSkillName, setNewSkillName] = useState('')
  const [localError, setLocalError] = useState('')
  const createSkill = useCreateSkill(userId)

  const toggle = (skillId) => {
    if (value.includes(skillId)) {
      onChange(value.filter((id) => id !== skillId))
    } else {
      onChange([...value, skillId])
    }
  }

  const handleCreate = async () => {
    const name = newSkillName.trim().replace(/\s+/g, ' ')
    if (!name) return
    if (name.length > 40) {
      setLocalError('Keep skill names under 40 characters.')
      return
    }

    const existing = skills.find((skill) => skill.name.toLowerCase() === name.toLowerCase())
    if (existing) {
      if (!value.includes(existing.id)) onChange([...value, existing.id])
      setNewSkillName('')
      setLocalError('')
      return
    }

    setLocalError('')
    try {
      const created = await createSkill.mutateAsync(name)
      if (!value.includes(created.id)) onChange([...value, created.id])
      setNewSkillName('')
    } catch (createError) {
      setLocalError(createError?.message || 'Could not create that skill.')
    }
  }

  const handleKeyDown = (event) => {
    if (event.nativeEvent?.isComposing) return
    if (event.key === 'Enter') {
      event.preventDefault()
      handleCreate()
    }
  }

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-medium text-ink">Skills</legend>
      <p className="mt-1 text-sm text-muted">Tag what this commit moved forward.</p>

      {skillsLoading && skills.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Loading skills…</p>
      ) : skills.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <Pill
              key={skill.id}
              selected={value.includes(skill.id)}
              onClick={() => toggle(skill.id)}
            >
              {skill.name}
            </Pill>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">
          {allowCreate
            ? 'No skills yet — add one below to tag this commit.'
            : 'No skills yet. Create skills from the Skills page.'}
        </p>
      )}

      {allowCreate && (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-start">
          <Input
            containerClassName="flex-1"
            aria-label="Create a new skill"
            placeholder="Create a skill, e.g. Testing"
            value={newSkillName}
            maxLength={40}
            autoComplete="off"
            onChange={(event) => {
              setNewSkillName(event.target.value)
              if (localError) setLocalError('')
            }}
            onKeyDown={handleKeyDown}
            error={localError}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={handleCreate}
            loading={createSkill.isPending}
            disabled={createSkill.isPending}
            className="sm:shrink-0"
          >
            {!createSkill.isPending && <Plus className="h-4 w-4" aria-hidden="true" />}
            Add skill
          </Button>
        </div>
      )}

      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export default SkillPicker
