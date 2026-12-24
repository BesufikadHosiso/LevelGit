import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Route as RouteIcon } from 'lucide-react'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import { useToast } from '../components/ui/useToast'
import CreatePathDialog from '../components/paths/CreatePathDialog'
import ExplorePathsDialog from '../components/paths/ExplorePathsDialog'
import ContinueCard from '../components/paths/list/ContinueCard'
import LeftPaths from '../components/paths/list/LeftPaths'
import PathGrid from '../components/paths/list/PathGrid'
import PathsHeader from '../components/paths/list/PathsHeader'
import PathsSkeleton from '../components/paths/list/PathsSkeleton'
import '../components/paths/paths-motion.css'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import {
  useCreateCustomPath,
  useDeletePath,
  useJoinOfficialPath,
  usePaths,
  useUpdatePath,
} from '../features/paths/queries'
import { nextIncompleteStep, pathProgress } from '../features/paths/stepOrder'
import { restoreListScroll, saveListScroll } from '../features/paths/scrollRestore'

const Paths = () => {
  usePageTitle('Paths · LevelGit')
  const { user } = useAuth()
  const userId = user?.id
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()

  const pathsQuery = usePaths(userId)
  const join = useJoinOfficialPath(userId)
  const createCustom = useCreateCustomPath(userId)
  const update = useUpdatePath(userId)
  const remove = useDeletePath(userId)

  const [exploreOpen, setExploreOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [joiningId, setJoiningId] = useState('')
  const [confirm, setConfirm] = useState(null)

  const paths = useMemo(() => pathsQuery.data ?? [], [pathsQuery.data])
  const activePaths = useMemo(
    () => paths.filter((path) => path.status !== 'archived'),
    [paths],
  )
  const leftPaths = useMemo(
    () => paths.filter((path) => path.status === 'archived'),
    [paths],
  )
  const continuePath = useMemo(
    () => activePaths.find((path) => nextIncompleteStep(path.path_steps)) ?? null,
    [activePaths],
  )
  const gridPaths = useMemo(
    () => activePaths.filter((path) => path.id !== continuePath?.id),
    [activePaths, continuePath],
  )

  const joinedRows = useMemo(() => {
    const rows = new Map()
    for (const path of paths) {
      if (path.template_id) rows.set(`${path.template_id}-${path.template_level}`, path)
    }
    return rows
  }, [paths])

  const run = async (mutation, variables, successMessage, errorMessage) => {
    try {
      await mutation.mutateAsync(variables)
      if (successMessage) toast.success(successMessage)
      return { ok: true }
    } catch (error) {
      toast.error(error?.message || errorMessage)
      return { ok: false }
    }
  }

  // Restore the list scroll position when returning from a path detail page.
  useEffect(() => {
    if (location.state?.restoreScroll && !pathsQuery.isLoading) {
      restoreListScroll()
    }
  }, [location.state?.restoreScroll, pathsQuery.isLoading])
  useEffect(() => () => saveListScroll(), [])

  const handleJoin = async (officialPath) => {
    setJoiningId(officialPath.templateId)
    let result
    try {
      await join.mutateAsync(officialPath)
      toast.success(`Added ${officialPath.title}.`)
      result = { ok: true }
    } catch (error) {
      const message = error?.message || 'Could not join path.'
      toast.error(message)
      result = { ok: false, error: message }
    }
    setJoiningId('')
    return result
  }

  const handleCreate = async ({ title, description }) => {
    try {
      const created = await createCustom.mutateAsync({ title, description })
      setCreateOpen(false)
      toast.success('Path created.')
      navigate(`/paths/${created.id}`)
      return { ok: true }
    } catch (error) {
      return { ok: false, error: error?.message || 'Could not create path.' }
    }
  }

  const handleOpen = (officialPath) => {
    const row = joinedRows.get(officialPath.templateId)
    setExploreOpen(false)
    if (row) navigate(`/paths/${row.id}`)
  }

  const handleConfirm = () => {
    if (!confirm) return
    const { type, path } = confirm
    setConfirm(null)
    if (type === 'leave') {
      void run(
        update,
        { pathId: path.id, patch: { status: 'archived' } },
        `You left ${path.title}.`,
        'Could not leave path.',
      )
    } else {
      void run(remove, path.id, `${path.title} was deleted.`, 'Could not delete path.')
    }
  }

  const openExplore = useCallback(() => setExploreOpen(true), [])
  const openCreate = useCallback(() => setCreateOpen(true), [])

  return (
    <div className="paths-enter-stagger space-y-8">
      <PathsHeader showActions onExplore={openExplore} onCreate={openCreate} />

      {pathsQuery.isLoading ? (
        <PathsSkeleton />
      ) : pathsQuery.isError ? (
        <EmptyState
          icon={RouteIcon}
          title="Paths could not load"
          description={pathsQuery.error?.message || 'Check your connection and try again.'}
          action={<Button onClick={() => pathsQuery.refetch()}>Retry</Button>}
        />
      ) : (
        <section aria-label="Your paths" className="space-y-8">
          {continuePath && (
            <ContinueCard
              path={continuePath}
              progress={pathProgress(continuePath.path_steps)}
              nextStep={nextIncompleteStep(continuePath.path_steps)}
            />
          )}

          {gridPaths.length > 0 && <PathGrid paths={gridPaths} entranceStart={2} />}

          {paths.length === 0 && (
            <EmptyState
              icon={RouteIcon}
              title="No paths yet"
              description="Find an official path or make your own. You can leave and return whenever you like."
              action={<Button onClick={openCreate}>Create path</Button>}
            />
          )}

          <LeftPaths paths={leftPaths} />
        </section>
      )}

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
