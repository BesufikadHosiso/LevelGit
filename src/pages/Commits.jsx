import { useMemo, useState } from 'react'
import { GitCommitHorizontal, Plus, RotateCcw, Search } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import Skeleton from '../components/ui/Skeleton'
import CommitCard from '../components/commits/CommitCard'
import CommitComposer from '../components/commits/CommitComposer'
import CommitsToolbar from '../components/commits/CommitsToolbar'
import CommitsSearchSheet from '../components/commits/CommitsSearchSheet'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import { getProfileTimeZone, todayKeyInTimeZone } from '../lib/dates'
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

  const [searchSheetOpen, setSearchSheetOpen] = useState(false)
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
  const matchLabel = isLoading
    ? 'Searching…'
    : commits.length === 0
      ? 'No commits match'
      : `${commits.length} ${commits.length === 1 ? 'commit matches' : 'commits match'}${
          commitsQuery.hasNextPage ? '+' : ''
        }`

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
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-headline font-semibold text-ink">Commits</h1>
            <button
              type="button"
              onClick={() => setSearchSheetOpen(true)}
              aria-label="Search and filter commits"
              aria-haspopup="dialog"
              className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors duration-150 hover:border-border-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
              {hasFilters && (
                <span
                  className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Every learning session, logged with meaning and evidence.
          </p>
        </div>
        <Button size="lg" onClick={openCreate} className="w-full shrink-0 sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Log a commit
        </Button>
      </header>

      <CommitsToolbar
        search={search}
        onSearchChange={setSearch}
        skillId={skillId}
        onSkillChange={setSkillId}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        skillOptions={skillOptions}
        skillsLoading={skillsQuery.isLoading}
        onClear={clearFilters}
        hasFilters={hasFilters}
      />

      <CommitsSearchSheet
        open={searchSheetOpen}
        onClose={() => setSearchSheetOpen(false)}
        search={search}
        onSearchChange={setSearch}
        skillId={skillId}
        onSkillChange={setSkillId}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        skillOptions={skillOptions}
        skillsLoading={skillsQuery.isLoading}
        onClear={clearFilters}
        hasFilters={hasFilters}
        matchLabel={matchLabel}
      />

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
