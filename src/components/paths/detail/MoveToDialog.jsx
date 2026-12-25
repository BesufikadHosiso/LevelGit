import { useState } from 'react'
import Button from '../../ui/Button'
import FormDialog from '../../ui/FormDialog'
import Input from '../../ui/Input'
import { clampPosition } from '../../../features/paths/stepOrder'

/** Pick a 1-based destination for a step. */
const MoveToDialog = ({ step, currentNumber, total, onClose, onMove }) => {
  const [value, setValue] = useState(String(currentNumber))

  const submit = (event) => {
    event.preventDefault()
    const target = clampPosition(value, 1, total)
    onMove(target - 1)
  }

  return (
    <FormDialog
      isOpen
      onClose={onClose}
      sheetOnMobile
      title="Move to"
      description={`"${step?.title ?? ''}" · position ${currentNumber} of ${total}`}
    >
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Position"
          type="number"
          min={1}
          max={total}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          hint={`From 1 to ${total}`}
          autoFocus
          data-autofocus
        />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" fullWidth onClick={onClose} className="sm:w-auto">
            Cancel
          </Button>
          <Button type="submit" fullWidth className="sm:w-auto">
            Move step
          </Button>
        </div>
      </form>
    </FormDialog>
  )
}

export default MoveToDialog
