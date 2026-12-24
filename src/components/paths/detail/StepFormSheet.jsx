import { useState } from 'react'
import Button from '../../ui/Button'
import FormDialog from '../../ui/FormDialog'
import Input from '../../ui/Input'
import { clampPosition, validateStepFields } from '../../../features/paths/stepOrder'

const EMPTY = { title: '', resource_url: '', resource_label: '', notes: '' }

const toValues = (step) =>
  step
    ? {
        title: step.title ?? '',
        resource_url: step.resource_url ?? '',
        resource_label: step.resource_label ?? '',
        notes: step.notes ?? '',
      }
    : EMPTY

/** One form for adding and editing steps; bottom sheet on phones, dialog on desktop. */
const StepFormSheet = ({
  isOpen,
  mode = 'add',
  step = null,
  position = 1,
  maxPosition = 1,
  showPosition = false,
  saving = false,
  onClose,
  onSubmit,
}) => {
  const [values, setValues] = useState(() => toValues(step))
  const [positionValue, setPositionValue] = useState(position)
  const [errors, setErrors] = useState({})

  const setField = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = validateStepFields(values)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    const result = await onSubmit({
      ...values,
      position: showPosition ? clampPosition(positionValue, 1, maxPosition) : undefined,
    })
    if (result?.errors) setErrors(result.errors)
    // Typed values stay intact when saving fails; the caller closes on success.
  }

  return (
    <FormDialog
      isOpen={isOpen ?? true}
      onClose={onClose}
      sheetOnMobile
      title={mode === 'edit' ? 'Edit step' : 'Add step'}
      description={mode === 'edit' ? 'Keep this step accurate and useful.' : 'One clear thing to learn or build.'}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input
          label="Step title"
          value={values.title}
          onChange={setField('title')}
          error={errors.title}
          maxLength={160}
          placeholder="What will you work through next?"
          autoFocus
          data-autofocus
        />
        <Input
          label="Resource link"
          type="url"
          inputMode="url"
          value={values.resource_url}
          onChange={setField('resource_url')}
          error={errors.resource_url}
          placeholder="https://..."
          hint="Optional · full https:// link."
        />
        <Input
          label="Resource label"
          value={values.resource_label}
          onChange={setField('resource_label')}
          maxLength={80}
          placeholder="Official guide"
        />
        <Input
          label="Notes"
          textarea
          rows={3}
          value={values.notes}
          onChange={setField('notes')}
          error={errors.notes}
          placeholder="Anything to remember when you get here."
          maxLength={1000}
        />
        {showPosition && (
          <Input
            label="Position"
            type="number"
            min={1}
            max={maxPosition}
            value={positionValue}
            onChange={(event) => setPositionValue(event.target.value)}
            hint={`From 1 to ${maxPosition}`}
          />
        )}
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button variant="ghost" fullWidth onClick={onClose} className="sm:w-auto">
            Cancel
          </Button>
          <Button type="submit" fullWidth loading={saving} className="sm:w-auto">
            {mode === 'edit' ? 'Save step' : 'Add step'}
          </Button>
        </div>
      </form>
    </FormDialog>
  )
}

export default StepFormSheet
