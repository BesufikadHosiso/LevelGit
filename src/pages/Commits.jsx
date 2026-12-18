import { useMemo, useState } from 'react'
import { GitCommitHorizontal, Plus, RotateCcw } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Select from '../components/ui/Select'
import Skeleton from '../components/ui/Skeleton'
import CommitCard from '../components/commits/CommitCard'
import CommitComposer from '../components/commits/CommitComposer'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import { getProfileTimeZone, todayKeyInTimeZone } from '../lib/dates'
import { DATE_RANGE_OPTIONS } from '../lib/commits'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { COMMITS_PAGE_SIZE, useCommits, useDeleteCommit } from '../features/commits/queries'
import { useSkills } from '../features/skills/queries'

const Commits = () => {
  usePageTitle('Commits · LevelGit')
  const { user, profile } = useAuth()
  const timeZone = getProfileTimeZone(profile)
  const todayKey = todayKeyInTimeZone(timeZone)

  const [search, setSearch] = useState('')
  const [skillId, setSkillId] = useState('')
  const [dateRange, setDateRange] = useState('all')
  const debouncedSearch = useDebouncedValue(search, 250)

  const [composer, setComposer] = useState({ open: false, commit: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [actionError, setActionError] = useState('')

  const skillsQuery = useSkills(user?.id)
  const skills = skillsQuery.data ?? []

  const commitsQuery = useCommits({
    userId: user?.id,
    search: debouncedSearch,
    skillId,
    dateRange,
    timeZone,
    todayKey,
  })
  const deleteCommit = useDeleteCommit(user?.id)

  const commits = useMemo(
    () => commitsQuery.data?.pages.flat() ?? [],
    [commitsQuery.data],
  )
  const hasFilters = Boolean(search.trim() || skillId || dateRange !== 'all')
  const isLoading = commitsQuery.isLoading
  const isInitialError = commitsQuery.isError && !commitsQuery.data

  const clearFilters = () => {
    setSearch('')
    setSkillId('')
    setDateRange('all')
  }

  const openCreate = () => {
    setActionError('')
    setComposer({ open: true, commit: null })
  }

  const openEdit = (commit) => {
    setActionError('')
    setComposer({ open: true, commit })
  }

  const closeComposer = () => setComposer({ open: false, commit: null })

  const confirmDelete = () => {
    if (!deleteTarget) return
    const target = deleteTarget
    setDeleteTarget(null)
    setActionError('')
    deleteCommit.mutate(target.id, {
      onError: (error) => {
        console.error('Delete commit failed:', error)
        setActionError(error?.message || 'Could not delete that commit. Please try again.')
      },
    })
  }

  const skillOptions = [
    { value: '', label: 'All skills' },
    ...skills.map((skill) => ({ value: skill.id, label: skill.name })),
  ]

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-headline font-semibold text-ink">Commits</h1>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Every learning session, logged with meaning and evidence.
          </p>
        </div>
        <Button size="lg" onClick={openCreate} className="w-full shrink-0 sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Log a commit
        </Button>
      </header>

      <Card className="p-4 sm:p-5">
        <search>
          <form
            role="search"
            aria-label="Filter commits"
            onSubmit={(event) => event.preventDefault()}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end"
          >
            <Input
              containerClassName="sm:col-span-2 lg:col-span-1"
              label="Search"
              type="search"
              placeholder="Title, insight, or what you built"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              autoComplete="off"
              enterKeyHint="search"
            />
            <Select
              label="Skill"
              options={skillOptions}
              value={skillId}
              onChange={(event) => setSkillId(event.target.value)}
              disabled={skillsQuery.isLoading}
            />
            <Select
              label="Date"
              options={DATE_RANGE_OPTIONS}
              value={dateRange}
              onChange={(event) => setDateRange(event.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              onClick={clearFilters}
              disabled={!hasFilters}
              className="w-full justify-center sm:col-span-2 lg:col-span-1 lg:w-auto"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear
            </Button>
          </form>
        </search>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          {isLoading
            ? 'Loading commits…'
            : `${commits.length} ${commits.length === 1 ? 'commit' : 'commits'} loaded${
                commitsQuery.hasNextPage ? '+' : ''
              }`}
          {commitsQuery.isFetching && !isLoading && !commitsQuery.isFetchingNextPage ? (
            <span className="ml-2 text-xs">Updating…</span>
          ) : null}
        </p>
        {hasFilters && (
          <p className="text-xs text-muted">Filters are applied to your timeline.</p>
        )}
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
            className="min-h-10 rounded-input px-2 font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Dismiss
          </button>
        </div>
      )}

      {isInitialError ? (
        <Card className="flex flex-col items-start gap-4 border-danger/30 sm:flex-row sm:items-center sm:justify-between">
          <div role="alert">
            <h2 className="text-base font-semibold text-ink">We couldn&apos;t load your commits.</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {commitsQuery.error?.message || 'Check your connection and try again.'}
            </p>
          </div>
          <Button variant="secondary" onClick={() => commitsQuery.refetch()} className="shrink-0">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        </Card>
      ) : isLoading ? (
        <div className="space-y-3" role="status" aria-label="Loading commits">
          <Skeleton className="h-36 w-full rounded-card" />
          <Skeleton className="h-36 w-full rounded-card" />
          <Skeleton className="h-36 w-full rounded-card" />
        </div>
      ) : commits.length === 0 ? (
        <EmptyState
          icon={GitCommitHorizontal}
          title={hasFilters ? 'No commits match those filters.' : 'Your journal starts with one commit.'}
          description={
            hasFilters
              ? 'Try a broader search, a different skill, or a wider date range.'
              : 'Write down what you learned, add what you built, and link the proof. It takes a minute.'
          }
          action={
            hasFilters ? (
              <Button variant="secondary" fullWidth onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button variant="secondary" fullWidth onClick={openCreate}>
                Log your first commit
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {commits.map((commit) => (
              <CommitCard
                key={commit.id}
                commit={commit}
                timeZone={timeZone}
                onEdit={() => openEdit(commit)}
                onDelete={() => setDeleteTarget(commit)}
              />
            ))}
          </div>

          <div className="flex flex-col items-center gap-2 pt-2">
            {commitsQuery.hasNextPage ? (
              <Button
                variant="secondary"
                onClick={() => commitsQuery.fetchNextPage()}
                loading={commitsQuery.isFetchingNextPage}
                disabled={commitsQuery.isFetchingNextPage}
                className="w-full sm:w-auto"
              >
                {commitsQuery.isFetchingNextPage
                  ? 'Loading more…'
                  : `Load more (${COMMITS_PAGE_SIZE} at a time)`}
              </Button>
            ) : (
              commits.length >= COMMITS_PAGE_SIZE && (
                <p className="text-xs text-muted">That&apos;s every commit in this view.</p>
              )
            )}
            {commitsQuery.isFetchNextPageError && (
              <p role="alert" className="text-sm text-danger">
                Could not load more commits. Try again.
              </p>
            )}
          </div>
        </>
      )}

      <CommitComposer
        open={composer.open}
        commit={composer.commit}
        onClose={closeComposer}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this commit?"
        variant="warning"
        confirmText="Delete commit"
        onConfirm={confirmDelete}
      >
        {deleteTarget ? (
          <>
            <span className="font-mono text-xs text-ink">{deleteTarget.short_hash}</span> —{' '}
            <span className="font-medium text-ink">{deleteTarget.title}</span> will be removed
            from your timeline, momentum, and skill levels. This can&apos;t be undone.
          </>
        ) : null}
      </Modal>
    </div>
  )
}

export default Commits
