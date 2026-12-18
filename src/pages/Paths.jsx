import { useMemo, useState } from 'react'
import { Compass, Plus, Route as RouteIcon } from 'lucide-react'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import Skeleton from '../components/ui/Skeleton'
import CreatePathDialog from '../components/paths/CreatePathDialog'
import ExplorePathsDialog from '../components/paths/ExplorePathsDialog'
import MyPathCard from '../components/paths/MyPathCard'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import { getOfficialPathForRow } from '../data/officialPaths'
import { useRecentCommits } from '../features/commits/queries'
import {
  useAddStep,
  useCreateCustomPath,
  useDeletePath,
  useDeleteStep,
  useJoinOfficialPath,
  useLinkStepCommit,
  usePaths,
  useReorderSteps,
  useSetStepDone,
  useUpdatePath,
} from '../features/paths/queries'

const PathActions = ({ onExplore, onCreate, stacked = false }) => (
  <div
    className={
      stacked
        ? 'flex flex-col gap-2'
        : 'flex flex-wrap items-center gap-2'
    }
  >
    <Button variant="secondary" onClick={onExplore}>
      <Compass className="h-4 w-4" aria-hidden="true" />
      Explore paths
    </Button>
    <Button onClick={onCreate}>
      <Plus className="h-4 w-4" aria-hidden="true" />
      Create path
    </Button>
  </div>
)

const Paths = () => {
  usePageTitle('Paths · LevelGit')
  const { user } = useAuth()
  const userId = user?.id

  const pathsQuery = usePaths(userId)
  const commitsQuery = useRecentCommits(userId, { limit: 50 })
  const join = useJoinOfficialPath(userId)
  const createCustom = useCreateCustomPath(userId)
  const update = useUpdatePath(userId)
  const remove = useDeletePath(userId)
  const addStep = useAddStep(userId)
  const setDone = useSetStepDone(userId)
  const linkCommit = useLinkStepCommit(userId)
  const deleteStep = useDeleteStep(userId)
  const reorder = useReorderSteps(userId)

  const [exploreOpen, setExploreOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [joiningId, setJoiningId] = useState('')
  const [confirm, setConfirm] = useState(null)

  const paths = useMemo(() => pathsQuery.data ?? [], [pathsQuery.data])
  const commits = useMemo(() => commitsQuery.data ?? [], [commitsQuery.data])
  const activePaths = paths.filter((path) => path.status !== 'archived')
  const leftPaths = paths.filter((path) => path.status === 'archived')
  const hasPaths = paths.length > 0

  const joinedRows = useMemo(() => {
    const rows = new Map()
    for (const path of paths) {
      if (path.template_id) rows.set(`${path.template_id}-${path.template_level}`, path)
    }
    return rows
  }, [paths])

  const busy = [
    join,
    createCustom,
    update,
    remove,
    addStep,
    setDone,
    linkCommit,
    deleteStep,
    reorder,
  ].some((mutation) => mutation.isPending)

  const perform = async (mutation, variables, message, { announceError = true } = {}) => {
    setError('')
    try {
      await mutation.mutateAsync(variables)
      if (message) setNotice(message)
      return { ok: true, error: '' }
    } catch (mutationError) {
      const text = mutationError?.message || 'That change could not be saved. Try again.'
      if (announceError) setError(text)
      return { ok: false, error: text }
    }
  }

  const run = async (mutation, variables, message) =>
    (await perform(mutation, variables, message)).ok

  const openExplore = () => {
    setError('')
    setExploreOpen(true)
  }

  const openCreate = () => {
    setError('')
    setCreateOpen(true)
  }

  const handleJoin = async (officialPath) => {
    setJoiningId(officialPath.templateId)
    const result = await perform(
      join,
      officialPath,
      `${officialPath.language} · ${officialPath.levelLabel} added to your paths.`,
      { announceError: false },
    )
    setJoiningId('')
    return result
  }

  const handleCreate = ({ title, description }) =>
    perform(
      createCustom,
      { title, description },
      'Path created.',
      { announceError: false },
    )

  const handleOpen = (officialPath) => {
    const row = joinedRows.get(`${officialPath.trackId}-${officialPath.level}`)
    setExploreOpen(false)
    if (!row) return
    requestAnimationFrame(() => {
      document.getElementById(`path-${row.id}`)?.scrollIntoView({ block: 'start' })
    })
  }

  const handleRejoin = (path) => {
    const official = getOfficialPathForRow(path)
    if (official) {
      run(join, official, `You are back on ${path.title}.`)
    } else {
      run(update, { pathId: path.id, patch: { status: 'active' } }, `You are back on ${path.title}.`)
    }
  }

  const handleConfirm = async () => {
    if (!confirm) return
    const { type, path } = confirm
    setConfirm(null)
    if (type === 'leave') {
      await run(
        update,
        { pathId: path.id, patch: { status: 'archived' } },
        `You left ${path.title}. Your progress is saved if you want to return.`,
      )
    } else {
      await run(remove, path.id, `${path.title} was deleted.`)
    }
  }

  const pathProps = {
    commits,
    busy,
    onToggleStep: ({ path, stepId, done }) =>
      run(setDone, { path, stepId, done }, done ? 'Step completed.' : 'Step reopened.'),
    onLinkStep: (stepId, commitId) =>
      run(linkCommit, { stepId, commitId }, commitId ? 'Commit linked to this step.' : 'Commit unlinked.'),
    onAddStep: (variables) => run(addStep, variables, 'Step added.'),
    onDeleteStep: (stepId) => run(deleteStep, { stepId }, 'Step removed.'),
    onMove: (first, second) => run(reorder, { first, second }, 'Steps reordered.'),
    onLeave: (path) => setConfirm({ type: 'leave', path }),
    onRejoin: handleRejoin,
    onDelete: (path) => setConfirm({ type: 'delete', path }),
    onRename: (pathId, patch) => run(update, { pathId, patch }, 'Path details saved.'),
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-headline font-semibold text-ink">Paths</h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Your paths stay front and center. Explore paths or create a path in a focused dialog.
          </p>
        </div>
        {hasPaths && <PathActions onExplore={openExplore} onCreate={openCreate} />}
      </header>

      {notice && (
        <p role="status" className="rounded-input bg-moss-soft px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <section aria-labelledby="my-paths-heading" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="my-paths-heading" className="text-xl font-semibold tracking-tight text-ink">
            Your paths
          </h2>
          <Badge color="neutral">{activePaths.length} active</Badge>
        </div>

        {pathsQuery.isLoading ? (
          <div className="space-y-4" role="status" aria-label="Loading paths">
            <Skeleton className="h-52 w-full rounded-card" />
            <Skeleton className="h-52 w-full rounded-card" />
          </div>
        ) : activePaths.length > 0 ? (
          <div className="space-y-5">
            {activePaths.map((path, index) => (
              <MyPathCard
                key={path.id}
                path={path}
                defaultOpen={index === 0}
                {...pathProps}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={RouteIcon}
            title={hasPaths ? 'No active paths' : 'No paths yet'}
            description="Find an official path or make your own. You can leave and return whenever you like."
            action={
              <PathActions onExplore={openExplore} onCreate={openCreate} stacked />
            }
          />
        )}

        {leftPaths.length > 0 && (
          <details className="rounded-card border border-border bg-surface/60 px-5 py-4">
            <summary className="cursor-pointer text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              Left paths ({leftPaths.length})
            </summary>
            <div className="mt-5 space-y-5">
              {leftPaths.map((path) => (
                <MyPathCard key={path.id} path={path} {...pathProps} />
              ))}
            </div>
          </details>
        )}
      </section>

      <ExplorePathsDialog
        isOpen={exploreOpen}
        onClose={() => setExploreOpen(false)}
        joinedRows={joinedRows}
        joiningId={joiningId}
        onJoin={handleJoin}
        onOpen={handleOpen}
      />

      <CreatePathDialog
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreate}
        busy={createCustom.isPending}
      />

      <Modal
        isOpen={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        variant="warning"
        title={confirm?.type === 'delete' ? 'Delete path?' : 'Leave path?'}
        confirmText={confirm?.type === 'delete' ? 'Delete path' : 'Leave path'}
        onConfirm={handleConfirm}
      >
        {confirm?.type === 'delete'
          ? `${confirm.path?.title} and its steps will be deleted. Committed work is untouched.`
          : `You can rejoin ${confirm?.path?.title} later. Completed steps and linked commits stay put.`}
      </Modal>
    </div>
  )
}

export default Paths
