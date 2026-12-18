import { useMemo, useRef, useState } from 'react'
import { Compass, Route as RouteIcon } from 'lucide-react'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Select from '../components/ui/Select'
import Skeleton from '../components/ui/Skeleton'
import MyPathCard from '../components/paths/MyPathCard'
import OfficialPathCard from '../components/paths/OfficialPathCard'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import {
  filterOfficialPaths,
  getOfficialPathForRow,
  OFFICIAL_LANGUAGES,
  OFFICIAL_PATHS,
  OFFICIAL_TRACK_COUNT,
  PATH_LEVELS,
} from '../data/officialPaths'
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

const LEVEL_OPTIONS = [
  { value: '', label: 'All levels' },
  ...PATH_LEVELS.map((level) => ({ value: level.value, label: level.label })),
]
const LANGUAGE_OPTIONS = [
  { value: '', label: 'All languages' },
  ...OFFICIAL_LANGUAGES.map((language) => ({ value: language, label: language })),
]

const Paths = () => {
  usePageTitle('Paths · LevelGit')
  const { user } = useAuth()
  const userId = user?.id
  const catalogRef = useRef(null)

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

  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('')
  const [level, setLevel] = useState('')
  const [customTitle, setCustomTitle] = useState('')
  const [customDescription, setCustomDescription] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [joiningId, setJoiningId] = useState('')
  const [confirm, setConfirm] = useState(null)

  const paths = useMemo(() => pathsQuery.data ?? [], [pathsQuery.data])
  const commits = useMemo(() => commitsQuery.data ?? [], [commitsQuery.data])
  const activePaths = paths.filter((path) => path.status !== 'archived')
  const leftPaths = paths.filter((path) => path.status === 'archived')

  const joinedRows = useMemo(() => {
    const rows = new Map()
    for (const path of paths) {
      if (path.template_id) rows.set(`${path.template_id}-${path.template_level}`, path)
    }
    return rows
  }, [paths])

  const catalog = useMemo(
    () => filterOfficialPaths({ query, level, language }),
    [query, level, language],
  )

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

  const run = async (mutation, variables, message) => {
    setError('')
    try {
      await mutation.mutateAsync(variables)
      setNotice(message)
      return true
    } catch (mutationError) {
      setError(mutationError?.message || 'That change could not be saved. Try again.')
      return false
    }
  }

  const clearFilters = () => {
    setQuery('')
    setLanguage('')
    setLevel('')
  }

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ block: 'start' })
  }

  const handleJoin = async (officialPath) => {
    setJoiningId(officialPath.templateId)
    await run(
      join,
      officialPath,
      `${officialPath.language} · ${officialPath.levelLabel} added to your paths.`,
    )
    setJoiningId('')
  }

  const handleOpen = (path) => {
    const row = joinedRows.get(`${path.trackId}-${path.level}`)
    if (!row) return
    document.getElementById(`path-${row.id}`)?.scrollIntoView({ block: 'start' })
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
    <div className="space-y-10">
      <header className="max-w-2xl">
        <h1 className="text-headline font-semibold text-ink">Paths</h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Follow a reading path assembled from the language&apos;s own documentation. Use one,
          leave it, or come back — your steps and commit links stay yours.
        </p>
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
            {activePaths.map((path) => (
              <MyPathCard key={path.id} path={path} {...pathProps} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={RouteIcon}
            title="No paths yet"
            description="Pick a beginner, intermediate, or advanced path built from official docs — or make your own."
            action={<Button onClick={scrollToCatalog}>Explore official paths</Button>}
          />
        )}
      </section>

      <Card className="p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Make your own path</h2>
        <p className="mt-1 text-sm text-muted">A blank path you can shape however you like.</p>
        <form
          className="mt-5 flex flex-col gap-3"
          onSubmit={async (event) => {
            event.preventDefault()
            const ok = await run(
              createCustom,
              { title: customTitle, description: customDescription },
              'Custom path created.',
            )
            if (ok) {
              setCustomTitle('')
              setCustomDescription('')
            }
          }}
        >
          <Input
            label="Path title"
            value={customTitle}
            onChange={(event) => setCustomTitle(event.target.value)}
            placeholder="e.g. Ship my first API"
            maxLength={120}
          />
          <Input
            label="Description"
            textarea
            rows={2}
            value={customDescription}
            onChange={(event) => setCustomDescription(event.target.value)}
            placeholder="What does finishing this path mean?"
            maxLength={1000}
          />
          <Button type="submit" variant="secondary" disabled={busy || !customTitle.trim()}>
            Create custom path
          </Button>
        </form>
      </Card>

      <section ref={catalogRef} aria-labelledby="catalog-heading" className="scroll-mt-24 space-y-5">
        <div>
          <h2 id="catalog-heading" className="text-xl font-semibold tracking-tight text-ink">
            Explore official paths
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            {OFFICIAL_PATHS.length} paths across {OFFICIAL_TRACK_COUNT} technologies. Every step
            links to first-party docs from projects like MDN, Python, Rust, Go, React, and Microsoft.
            Nothing is added to your journal until you choose a path.
          </p>
        </div>

        <search>
          <form
            className="grid gap-3 sm:grid-cols-3"
            onSubmit={(event) => event.preventDefault()}
          >
            <Input
              label="Search paths"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try python, hooks, or ownership"
            />
            <Select
              label="Language"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              options={LANGUAGE_OPTIONS}
            />
            <Select
              label="Level"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              options={LEVEL_OPTIONS}
            />
          </form>
        </search>

        <p className="text-sm text-muted" role="status">
          {catalog.length} {catalog.length === 1 ? 'path' : 'paths'} available
        </p>

        {catalog.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {catalog.map((path) => {
              const joined = joinedRows.get(path.templateId)
              return (
                <OfficialPathCard
                  key={path.templateId}
                  path={path}
                  joinedStatus={joined?.status}
                  joining={joiningId === path.templateId}
                  onJoin={() => handleJoin(path)}
                  onOpen={() => handleOpen(path)}
                />
              )
            })}
          </div>
        ) : (
          <EmptyState
            icon={Compass}
            title="No official path matches that"
            description="Try a language name, a keyword, or clear the filters. The catalog only contains first-party documentation."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        )}
      </section>

      {leftPaths.length > 0 && (
        <section aria-labelledby="left-paths-heading" className="space-y-5">
          <h2 id="left-paths-heading" className="text-xl font-semibold tracking-tight text-ink">
            Paths you left
          </h2>
          <p className="text-sm text-muted">Progress is kept here — rejoin whenever it fits.</p>
          {leftPaths.map((path) => (
            <MyPathCard key={path.id} path={path} {...pathProps} />
          ))}
        </section>
      )}

      <Modal
        isOpen={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        variant="warning"
        title={confirm?.type === 'delete' ? 'Delete this path?' : 'Leave this path?'}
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
