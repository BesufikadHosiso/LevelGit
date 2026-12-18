import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Timer } from 'lucide-react'
import Card from '../ui/Card'
import Button from '../ui/Button'

const OPTIONS = [10, 25, 50]
const STORAGE_KEY = 'levelgit-focus-minutes'

function getInitialMinutes() {
  try {
    const stored = Number(window.localStorage.getItem(STORAGE_KEY))
    if (OPTIONS.includes(stored)) return stored
  } catch {
    // localStorage may be unavailable
  }
  return 25
}

const QuickTimer = () => {
  const navigate = useNavigate()
  const [minutes, setMinutes] = useState(getInitialMinutes)

  const startFocus = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(minutes))
    } catch {
      // localStorage may be unavailable
    }
    navigate(`/focus?minutes=${minutes}`)
  }

  return (
    <Card className="p-4 sm:p-6" padded={false}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-accent-soft text-accent">
          <Timer className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-ink">Quick focus</h2>
          <p className="mt-0.5 text-sm leading-relaxed text-muted">
            Pick a block and start. The timer keeps counting if you switch tabs.
          </p>
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className="sr-only">Focus length</legend>
        <div className="grid grid-cols-3 gap-1 rounded-input border border-border bg-surface-2 p-1">
          {OPTIONS.map((option) => (
            <label key={option} className="relative cursor-pointer">
              <input
                type="radio"
                name="quick-focus-minutes"
                value={option}
                checked={minutes === option}
                onChange={() => setMinutes(option)}
                className="peer sr-only"
              />
              <span className="flex min-h-11 items-center justify-center rounded-input border border-transparent px-2 text-sm font-medium text-muted transition-colors duration-150 peer-checked:border-border peer-checked:bg-surface peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {option} min
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Button variant="secondary" fullWidth className="mt-4" onClick={startFocus}>
        Start {minutes} min focus
      </Button>
    </Card>
  )
}

export default QuickTimer
