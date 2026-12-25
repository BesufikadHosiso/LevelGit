import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, MoveVertical, Route as RouteIcon } from 'lucide-react'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import { useToast } from '../components/ui/useToast'
import MoveToDialog from '../components/paths/detail/MoveToDialog.jsx'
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
  useRestoreStep,
  useReorderPathSteps,
  useSetStepDone,
  useUpdatePath,
  useUpdateStep,
} from '../features/paths/queries'
import {
  clampPosition,
  insertStepIds,
  nextAppendPosition,
  pathProgress,
  stepIds,
} from '../features/paths/stepOrder'

const PathDetail = () => {
  const { pathId } = useParams()
  const { user } = useAuth()
  const userId = user?.id
  const navigate = useNavigate()
  const toast = useToast()
  const anchorRef = useRef(null)
  const undoRef = useRef(null)
  const celebrateTimerRef = useRef(null)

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
  const reorder = useReorderPathSteps(userId)
  const restoreStep = useRestoreStep(userId)
  const updatePath = useUpdatePath(userId)
  const deletePath = useDeletePath(userId)
  const joinOfficial = useJoinOfficialPath(userId)

  const [stepSheet, setStepSheet] = useState(null)
  const [moveToStep, setMoveToStep] = useState(null)
  const [editPathOpen, setEditPathOpen] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [justCompleted, setJustCompleted] = useState(false)

  usePageTitle(path ? `${path.title} · Paths · LevelGit` : 'Path · LevelGit')

  useEffect(() => () => window.clearTimeout(celebrateTimerRef.current), [])

  const saving =
    setStepDone.isPending ||
    linkCommit.isPending ||
    addStep.isPending ||
    updateStep.isPending ||
    deleteStep.isPending ||
    reorder.isPending ||
    restoreStep.isPending ||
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
          : restoreStep.isPending
            ? restoreStep.variables?.id
            : null

  const clearUndo = () => {
    const pending = undoRef.current
    if (!pending) return
    undoRef.current = null
    toast.dismiss(pending.id)
  }

  const showUndo = (message, runUndo) => {
    clearUndo()
    const id = toast.success(message, {
      duration: 8000,
      action: {
        label: 'Undo',
        onClick: () => {
          const pending = undoRef.current
          undoRef.current = null
          void pending?.run()
        },
      },
    })
    undoRef.current = { id, run: runUndo }
  }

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
    clearUndo()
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
    clearUndo()
    void run(linkCommit, { stepId, commitId })
  }

  const handleSubmitStep = async (values) => {
    clearUndo()
    const maxPosition = stepSheet?.mode === 'edit' ? steps.length : steps.length + 1
    const desiredIndex =
      clampPosition(values.position ?? (stepSheet?.insertIndex ?? steps.length) + 1, 1, maxPosition) - 1

    if (stepSheet?.mode === 'edit') {
      const { ...patch } = values
      delete patch.position
      const result = await run(
        updateStep,
        { stepId: stepSheet.step.id, patch },
        'Step updated.',
      )
      if (!result.ok) return result
      const currentIndex = steps.findIndex((step) => step.id === stepSheet.step.id)
      if (currentIndex !== -1 && desiredIndex !== currentIndex) {
        const moved = await run(
          reorder,
          { pathId: path.id, operation: { type: 'move', stepId: stepSheet.step.id, toIndex: desiredIndex } },
          null,
        )
        if (!moved.ok) {
          toast.error(`Step saved, but could not move to position ${desiredIndex + 1}.`)
        }
      }
      setStepSheet(null)
      return { ok: true }
    }

    const { ...fields } = values
    delete fields.position
    let created
    try {
      created = await addStep.mutateAsync({
        path,
        nextPosition: nextAppendPosition(steps),
        ...fields,
      })
    } catch (error) {
      toast.error(error?.message || 'Could not add step.')
      return { ok: false }
    }

    const orderedIds = insertStepIds(steps, created.step.id, desiredIndex)
    try {
      await reorder.mutateAsync({ pathId: path.id, operation: { type: 'set', orderedIds } })
      toast.success('Step added.')
    } catch (error) {
      // Never delete typed content: the new step stays at the end instead.
      toast.error(`Step added at the end. ${error?.message || 'Could not move it to that position.'}`)
    }
    setStepSheet(null)
    return { ok: true }
  }

  const handleReorder = async (operation, targetIndex) => {
    clearUndo()
    const previousIds = stepIds(steps)
    const movedId =
      operation.type === 'move' ? operation.stepId : operation.orderedIds[targetIndex]
    const result = await run(reorder, { pathId: path.id, operation }, null)
    if (!result.ok) return
    const fromIndex = previousIds.indexOf(movedId)
    if (fromIndex !== -1 && fromIndex !== targetIndex) {
      showUndo(`Step moved to position ${targetIndex + 1}.`, async () => {
        clearUndo()
        const undone = await run(
          reorder,
          { pathId: path.id, operation: { type: 'set', orderedIds: previousIds } },
          null,
        )
        if (undone.ok) toast.success('Move undone.')
      })
    }
  }

  const handleMove = (stepId, toIndex) => {
    void handleReorder({ type: 'move', stepId, toIndex }, toIndex)
  }

  const renderStepMenu = (step, index) => [
    {
      id: 'up',
      label: 'Move up',
      icon: ArrowUp,
      disabled: index === 0,
      onSelect: () => handleMove(step.id, index - 1),
    },
    {
      id: 'down',
      label: 'Move down',
      icon: ArrowDown,
      disabled: index === steps.length - 1,
      onSelect: () => handleMove(step.id, index + 1),
    },
    {
      id: 'to',
      label: 'Move to',
      icon: MoveVertical,
      disabled: steps.length < 2,
      onSelect: () => setMoveToStep(step),
    },
  ]

  const handleConfirm = () => {
    if (!confirm) return
    const { type, step } = confirm
    setConfirm(null)
    if (type === 'delete-step') {
      clearUndo()
      const snapshot = { ...step }
      void run(deleteStep, { stepId: snapshot.id, path }, null).then((result) => {
        if (result.ok) {
          showUndo('Step deleted.', async () => {
            clearUndo()
            const restored = await run(restoreStep, snapshot, null)
            if (restored.ok) toast.success('Step restored.')
          })
        }
      })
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
    <div className="paths-enter-stagger space-y-6">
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
        onInsertAt={(insertIndex) => setStepSheet({ mode: 'add', insertIndex })}
        onReorder={handleReorder}
        renderStepMenu={renderStepMenu}
      />

      {stepSheet && (
        <StepFormSheet
          key={stepSheet.step ? `edit-${stepSheet.step.id}` : `add-${stepSheet.insertIndex}`}
          mode={stepSheet.mode}
          step={stepSheet.step ?? null}
          position={
            stepSheet.mode === 'edit'
              ? (steps.findIndex((step) => step.id === stepSheet.step.id) + 1 || 1)
              : (stepSheet.insertIndex ?? steps.length) + 1
          }
          maxPosition={stepSheet.mode === 'edit' ? steps.length : steps.length + 1}
          showPosition
          saving={saving}
          onClose={() => setStepSheet(null)}
          onSubmit={handleSubmitStep}
        />
      )}

      {moveToStep && (
        <MoveToDialog
          step={moveToStep}
          currentNumber={steps.findIndex((step) => step.id === moveToStep.id) + 1}
          total={steps.length}
          onClose={() => setMoveToStep(null)}
          onMove={(toIndex) => {
            const stepId = moveToStep.id
            setMoveToStep(null)
            handleMove(stepId, toIndex)
          }}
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
