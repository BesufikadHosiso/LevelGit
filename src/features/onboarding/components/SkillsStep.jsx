import { Plus, X } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Pill from '../../../components/ui/Pill'

const SkillsStep = ({
  skills = [],
  skillInput = '',
  skillError = '',
  suggestions = [],
  maxSkills = 12,
  onSkillInputChange,
  onSkillKeyDown,
  onAddSkill,
  onRemoveSkill,
  onToggleSuggestion,
}) => (
  <section aria-labelledby="skills-step-title" className="w-full">
    <div data-onboarding-stagger="1" className="space-y-2">
      <h1 id="skills-step-title" className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[2rem]">
        What are you learning?
      </h1>
      <p className="max-w-prose text-base leading-relaxed text-muted">
        Choose the skills you want to track as you grow. You can change these later.
      </p>
    </div>
    <div data-onboarding-stagger="2" className="mt-8 space-y-7">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <Input
          containerClassName="min-w-0 flex-1"
          label="Add a skill"
          placeholder="Type a skill and press Enter"
          value={skillInput}
          onChange={(event) => onSkillInputChange?.(event.target.value)}
          onKeyDown={onSkillKeyDown}
          error={skillError}
        />
        <Button type="button" variant="secondary" onClick={onAddSkill} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </Button>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink">Your skills</h2>
          <p className="text-xs text-muted" aria-live="polite">{skills.length} of {maxSkills}</p>
        </div>
        {skills.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Selected skills">
            {skills.map((skill) => (
              <li key={skill}>
                <Pill selected className="onboarding-chip">
                  <span>{skill}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() => onRemoveSkill?.(skill)}
                    className="ml-1 inline-flex min-h-6 min-w-6 items-center justify-center rounded-full text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </Pill>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm leading-relaxed text-muted">No skills selected yet. You can skip this step and add skills later.</p>
        )}
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink">Suggestions</h2>
          <span className="text-xs text-muted">Tap to add or remove</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((skill) => {
            const selected = skills.some((item) => item.toLowerCase() === skill.toLowerCase())
            return (
              <Pill
                key={skill}
                selected={selected}
                onClick={() => onToggleSuggestion?.(skill)}
                className="onboarding-chip"
              >
                {selected ? '✓ ' : '+ '}{skill}
              </Pill>
            )
          })}
        </div>
        <p className="text-xs leading-relaxed text-muted">You can add up to {maxSkills} skills. Skill XP comes from commits you log.</p>
      </div>
    </div>
  </section>
)
export default SkillsStep
