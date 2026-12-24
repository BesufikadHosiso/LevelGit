import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Route as RouteIcon } from 'lucide-react'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import { useToast } from '../components/ui/useToast'
import PathHeader from '../components/paths/detail/PathHeader'
import PathDetailSkeleton from '../components/paths/detail/PathDetailSkeleton'
import PathEditSheet from '../components/paths/detail/PathEditSheet'
import StepFormSheet from '../components/paths/detail/StepFormSheet'
import StepTimeline from '../components/paths/detail/StepTimeline'
import StickyPathBar from '../components/paths/detail/StickyPathBar'
import '../components/paths/paths-motion.css'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import { getOfficialPathForRow } from '../data/officialPaths'
import { useCommitOptions } from '../features/commits/queries'
import {
  useAddStep,
  useDeletePath,
  useDeleteStep,
  useJoinOfficialPath,
  useLinkStepCommit,
  usePath,
  useSetStepDone,
  useUpdatePath,
  useUpdateStep,
} from '../features/paths/queries'
import { nextAppendPosition, pathProgress } from '../features/paths/stepOrder'

const PathDetail = () => {
  const { pathId } = useParams()
  const { user } = useAuth()
  const userId = user?.id
  const navigate = useNavigate()
  const toast = useToast()
  const anchorRef = useRef(null)

  const pathQuery = usePath(userId, pathId)
  const path = pathQuery.data ?? null
  const steps = useMemo(() => path?.path_steps ?? [], [path])
  const linkedCommitIds = useMemo(
    () => steps.map((step) => step.commit_id).filter(Boolean),
    [steps],
  )
  const { commits } = useCommitOptions(userId, linkedCommitIds)
  const progress = pathProgress(steps)

  const setStepDone = useSetStepDone(userId)
  const linkCommit = useLinkStepCommit(userId)
  const addStep = useAddStep(userId)
  const updateStep = useUpdateStep(userId)
  const deleteStep = useDeleteStep(userId)
  const updatePath = useUpdatePath(userId)
  const deletePath = useDeletePath(userId)
  const joinOfficial = useJoinOfficialPath(userId)

  const [stepSheet, setStepSheet] = useState(null)
  const [editPathOpen, setEditPathOpen] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [justCompleted, setJustCompleted] = useState(false)
  const celebrateTimerRef = useRef(null)

  usePageTitle(path ? `${path.title} · Paths · LevelGit` : 'Path · LevelGit')

  useEffect(() => () => window.clearTimeout(celebrateTimerRef.current), [])

  const saving =
    setStepDone.isPending ||
    linkCommit.isPending ||
    addStep.isPending ||
    updateStep.isPending ||
    deleteStep.isPending ||
    updatePath.isPending ||
    deletePath.isPending ||
    joinOfficial.isPending
  const savingStepId = setStepDone.isPending
    ? setStepDone.variables?.stepId
    : linkCommit.isPending
      ? linkCommit.variables?.stepId
      : updateStep.isPending
        ? updateStep.variables?.stepId
        : deleteStep.isPending
          ? deleteStep.variables?.stepId
          : null

  const run = async (mutation, variables, message) => {
    try {
      await mutation.mutateAsync(variables)
      if (message) toast.success(message)
      return { ok: true }
    } catch (error) {
      toast.error(error?.message || 'Something went wrong. Try again.')
      return { ok: false }
    }
  }

  const handleToggleStep = async (step) => {
    const completesPath =
      !step.done && progress.total > 0 && progress.doneCount + 1 === progress.total
    const result = await run(setStepDone, { path, stepId: step.id, done: !step.done })
    if (result.ok && completesPath) {
      setJustCompleted(true)
      window.clearTimeout(celebrateTimerRef.current)
      celebrateTimerRef.current = window.setTimeout(() => setJustCompleted(false), 1200)
    }
  }

  const handleLinkCommit = (stepId, commitId) => {
    void run(linkCommit, { stepId, commitId })
  }

  const handleSubmitStep = async (values) => {
    if (stepSheet?.mode === 'edit') {
      const result = await run(
        updateStep,
        { stepId: stepSheet.step.id, patch: values },
        'Step updated.',
      )
      if (result.ok) setStepSheet(null)
      return result
    }
    const result = await run(
      addStep,
      {
        path,
        nextPosition: nextAppendPosition(steps),
        ...values,
      },
      'Step added.',
    )
    if (result.ok) setStepSheet(null)
    return result
  }

  const handleConfirm = () => {
    if (!confirm) return
    const { type, step } = confirm
    setConfirm(null)
    if (type === 'delete-step') {
      void run(deleteStep, { stepId: step.id, path }, 'Step deleted.')
    } else if (type === 'delete-path') {
      void run(deletePath, path.id, `${path.title} was deleted.`).then((result) => {
        if (result.ok) navigate('/paths', { state: { restoreScroll: true } })
      })
    } else if (type === 'leave') {
      void run(
        updatePath,
        { pathId: path.id, patch: { status: 'archived' } },
        `You left ${path.title}.`,
      )
    } else if (type === 'rejoin') {
      const official = getOfficialPathForRow(path)
      if (official) {
        void run(joinOfficial, official, `You are back on ${path.title}.`)
      } else {
        void run(
          updatePath,
          { pathId: path.id, patch: { status: 'active' } },
          `You are back on ${path.title}.`,
        )
      }
    }
  }

  if (pathQuery.isLoading) return <PathDetailSkeleton />

  if (pathQuery.isError) {
    return (
      <EmptyState
        icon={RouteIcon}
        title="Path could not load"
        description={pathQuery.error?.message || 'Check your connection and try again.'}
        action={<Button fullWidth onClick={() => pathQuery.refetch()}>Retry</Button>}
      />
    )
  }

  if (!path) {
    return (
      <EmptyState
        icon={RouteIcon}
        title="Path not found"
        description="This path may have been deleted, or it belongs to another account."
        action={
          <Button fullWidth onClick={() => navigate('/paths', { state: { restoreScroll: false } })}>
            Back to paths
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <PathHeader
        path={path}
        progress={progress}
        justCompleted={justCompleted}
        onEdit={() => setEditPathOpen(true)}
        onLeave={() => setConfirm({ type: 'leave' })}
        onRejoin={() => setConfirm({ type: 'rejoin' })}
        onDelete={() => setConfirm({ type: 'delete-path' })}
      />
      <div ref={anchorRef} aria-hidden="true" />
      <StickyPathBar path={path} progress={progress} anchorRef={anchorRef} />

      <StepTimeline
        steps={steps}
        commits={commits}
        savingStepId={savingStepId}
        onToggleStep={handleToggleStep}
        onLinkCommit={handleLinkCommit}
        onEditStep={(step) => setStepSheet({ mode: 'edit', step })}
        onDeleteStep={(step) => setConfirm({ type: 'delete-step', step })}
        onOpenAdd={() => setStepSheet({ mode: 'add' })}
      />

      {stepSheet && (
        <StepFormSheet
          key={stepSheet.step ? `edit-${stepSheet.step.id}` : 'add'}
          mode={stepSheet.mode}
          step={stepSheet.step ?? null}
          position={steps.length + 1}
          maxPosition={steps.length + 1}
          saving={saving}
          onClose={() => setStepSheet(null)}
          onSubmit={handleSubmitStep}
        />
      )}

      {editPathOpen && (
        <PathEditSheet
          path={path}
          saving={updatePath.isPending}
          onClose={() => setEditPathOpen(false)}
          onSave={(patch) => run(updatePath, { pathId: path.id, patch }, 'Path updated.')}
        />
      )}

      <Modal
        isOpen={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        variant="warning"
        title={
          confirm?.type === 'delete-step'
            ? 'Delete step?'
            : confirm?.type === 'delete-path'
              ? 'Delete path?'
              : confirm?.type === 'leave'
                ? 'Leave path?'
                : 'Rejoin path?'
        }
        confirmText={
          confirm?.type === 'delete-step'
            ? 'Delete step'
            : confirm?.type === 'delete-path'
              ? 'Delete path'
              : confirm?.type === 'leave'
                ? 'Leave path'
                : 'Rejoin path'
        }
        onConfirm={handleConfirm}
      >
        {confirm?.type === 'delete-step'
          ? `"${confirm.step?.title}" will be removed from this path.`
          : confirm?.type === 'delete-path'
            ? `${path.title} and its steps will be deleted. Committed work is untouched.`
            : confirm?.type === 'leave'
              ? 'You can rejoin later. Completed steps and linked commits stay put.'
              : `Your steps and edits on ${path.title} stay as they are.`}
      </Modal>
    </div>
  )
}

export default PathDetail
