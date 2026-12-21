import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import SkillPicker from './SkillPicker'
import CommitStamp from './CommitStamp'
import { useAuth } from '../../app/useAuth'
import { useToast } from '../ui/useToast'
import { useSkills } from '../../features/skills/queries'
import { useCreateCommit, useUpdateCommit } from '../../features/commits/queries'
import {
  ENERGY_OPTIONS,
  buildCommitRow,
  commitToFormValues,
  createCommitSchema,
  emptyCommitValues,
} from '../../lib/commits'
import {
  getProfileTimeZone,
  minBackdateKey,
  todayKeyInTimeZone,
} from '../../lib/dates'

const EMPTY_PREFILL = {}

const CommitComposer = ({
  open,
  onClose,
  commit = null,
  prefill = EMPTY_PREFILL,
  focusSessionId = null,
  onSaved,
}) => {
  const dialogRef = useRef(null)
  const titleId = useId()
  const openedKeyRef = useRef(null)
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const toast = useToast()

  const timeZone = getProfileTimeZone(profile)
  const todayKey = todayKeyInTimeZone(timeZone)
  const minDateKey = minBackdateKey(todayKey, 30)
  const isEdit = Boolean(commit?.id)

  const [savedCommit, setSavedCommit] = useState(null)
  const [formError, setFormError] = useState('')

  const schema = useMemo(
    () => createCommitSchema({ todayKey, minDateKey }),
    [minDateKey, todayKey],
  )

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: emptyCommitValues(todayKey, prefill),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })

  const skillsQuery = useSkills(user?.id, { enabled: Boolean(user?.id) })
  const skills = skillsQuery.data ?? []
  const createCommit = useCreateCommit(user?.id)
  const updateCommit = useUpdateCommit(user?.id)
  const busy = isSubmitting || createCommit.isPending || updateCommit.isPending

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    if (!open) {
      openedKeyRef.current = null
      return
    }
    const key = commit?.id ?? 'new'
    if (openedKeyRef.current === key) return
    openedKeyRef.current = key
    setSavedCommit(null)
    setFormError('')
    reset(
      commit
        ? commitToFormValues(commit, timeZone, todayKey)
        : emptyCommitValues(todayKey, prefill),
    )
  }, [open, commit, timeZone, todayKey, prefill, reset])

  const requestClose = () => {
    if (busy) {
      setFormError('Saving your commit — one moment.')
      return
    }
    onClose?.()
  }

  const handleCancel = (event) => {
    event.preventDefault()
    requestClose()
  }

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) requestClose()
  }

  const onSubmit = async (values) => {
    setFormError('')
    const selectedSkills = values.skill_ids
      .map((id) => skills.find((skill) => skill.id === id))
      .filter(Boolean)
    if (selectedSkills.length !== values.skill_ids.length) {
      const message = 'One of the selected skills is no longer available. Pick it again.'
      setFormError(message)
      toast.error(message)
      return
    }

    const row = buildCommitRow(values, {
      timeZone,
      todayKey,
      existing: isEdit ? commit : null,
    })

    try {
      const saved = isEdit
        ? await updateCommit.mutateAsync({
            commitId: commit.id,
            row,
            selectedSkills,
            existing: commit,
          })
        : await createCommit.mutateAsync({
            row,
            selectedSkills,
            focusSessionId,
          })
      setSavedCommit(saved)
      toast.success(isEdit ? 'Commit updated.' : 'Commit saved.')
      if (!isEdit) onSaved?.(saved)
    } catch (error) {
      console.error('Could not save commit:', error)
      const message = error?.message || 'Could not save this commit. Please try again.'
      setFormError(message)
      toast.error(message)
    }
  }

  const handleLogAnother = () => {
    setSavedCommit(null)
    setFormError('')
    reset(emptyCommitValues(todayKey, prefill))
  }

  const goToTimeline = () => {
    onClose?.()
    navigate('/commits')
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-2xl bg-transparent p-0 text-ink backdrop:bg-scrim backdrop:backdrop-blur-sm sm:w-[calc(100%-2rem)]"
    >
      <div className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-modal border border-border bg-surface text-ink shadow-popover">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-surface/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="min-w-0">
            <h1 id={titleId} className="text-xl font-semibold tracking-tight text-ink">
              {savedCommit
                ? isEdit
                  ? 'Commit updated'
                  : 'Commit saved'
                : isEdit
                  ? 'Edit commit'
                  : 'Log a commit'}
            </h1>
            <p className="mt-0.5 text-sm text-muted">
              {savedCommit
                ? 'Nice work. The proof is in your journal.'
                : 'Capture what you learned and what proves it.'}
            </p>
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close commit composer"
            className="-mt-1 -mr-1 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-input text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {savedCommit ? (
          <div className="px-5 py-6 sm:px-6">
            <CommitStamp commit={savedCommit} mode={isEdit ? 'edit' : 'create'} />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {isEdit ? (
                <>
                  <Button variant="secondary" onClick={goToTimeline}>
                    View timeline
                  </Button>
                  <Button onClick={onClose}>Done</Button>
                </>
              ) : (
                <>
                  <Button variant="secondary" onClick={handleLogAnother}>
                    Log another
                  </Button>
                  <Button onClick={goToTimeline}>View timeline</Button>
                </>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate aria-labelledby={titleId}>
            <div className="space-y-5 px-5 py-5 sm:px-6">
              {formError && (
                <div
                  role="alert"
                  className="rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
                >
                  {formError}
                </div>
              )}

              <Input
                label="Title"
                placeholder="What clicked today?"
                autoComplete="off"
                maxLength={140}
                autoFocus
                error={errors.title?.message}
                {...register('title')}
              />

              <Input
                label="Insight"
                textarea
                rows={3}
                placeholder="What did you learn?"
                hint="One or two clear sentences is enough."
                maxLength={2000}
                error={errors.insight?.message}
                {...register('insight')}
              />

              <Input
                label="What I built"
                textarea
                rows={2}
                placeholder="A demo, a fix, a note, or a snippet"
                hint="Optional — the artifact behind the insight."
                maxLength={2000}
                error={errors.built?.message}
                {...register('built')}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Evidence link"
                  type="url"
                  inputMode="url"
                  placeholder="https://github.com/..."
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  hint="Optional · https:// links only"
                  error={errors.evidence_url?.message}
                  {...register('evidence_url')}
                />
                <Input
                  label="Evidence label"
                  placeholder="Pull request #12"
                  hint="Optional — how the link should read."
                  maxLength={80}
                  error={errors.evidence_label?.message}
                  {...register('evidence_label')}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Date"
                  type="date"
                  min={minDateKey}
                  max={todayKey}
                  hint="Backdate up to 30 days."
                  error={errors.committed_date?.message}
                  {...register('committed_date')}
                />
                <Input
                  label="Duration (minutes)"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={600}
                  step={5}
                  placeholder="25"
                  hint="Optional — focus time for this commit."
                  error={errors.duration_minutes?.message}
                  {...register('duration_minutes')}
                />
              </div>

              <fieldset>
                <legend className="text-sm font-medium text-ink">Energy</legend>
                <p className="mt-1 text-sm text-muted">Optional — how the session felt.</p>
                <div className="mt-2 grid grid-cols-2 gap-1 rounded-input border border-border bg-surface-2 p-1 sm:grid-cols-4">
                  {ENERGY_OPTIONS.map((option) => (
                    <label key={option.value} className="relative cursor-pointer">
                      <input
                        type="radio"
                        value={option.value}
                        className="peer sr-only"
                        {...register('energy')}
                      />
                      <span className="flex min-h-11 items-center justify-center rounded-input border border-transparent px-2 text-sm font-medium text-muted transition-colors duration-150 peer-checked:border-border peer-checked:bg-surface peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <Controller
                name="skill_ids"
                control={control}
                render={({ field }) => (
                  <SkillPicker
                    userId={user?.id}
                    skills={skills}
                    skillsLoading={skillsQuery.isLoading}
                    value={field.value ?? []}
                    onChange={field.onChange}
                    error={errors.skill_ids?.message}
                  />
                )}
              />
            </div>

            <div className="sticky bottom-0 z-10 flex flex-col gap-3 border-t border-border bg-surface/95 px-5 py-4 backdrop-blur sm:flex-row sm:justify-end sm:px-6">
              <Button
                type="button"
                variant="secondary"
                onClick={requestClose}
                disabled={busy}
                className="sm:w-auto"
              >
                Cancel
              </Button>
              <Button type="submit" loading={busy} disabled={busy} className="sm:w-auto">
                {isEdit ? 'Save changes' : 'Commit'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  )
}

export default CommitComposer
