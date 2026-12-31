import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { GitCommitHorizontal, Plus, RotateCcw, Search } from 'lucide-react'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import CommitRow from '../components/commits/CommitRow'
import DateGroupHeader from '../components/commits/DateGroupHeader'
import ActivityStrip from '../components/commits/ActivityStrip'
import CommitComposer from '../components/commits/CommitComposer'
import CommitsToolbar from '../components/commits/CommitsToolbar'
import CommitsSearchSheet from '../components/commits/CommitsSearchSheet'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import { getProfileTimeZone, todayKeyInTimeZone, formatDuration } from '../lib/dates'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useCommitById, useCommits, useDeleteCommit } from '../features/commits/queries'
import { useSkills } from '../features/skills/queries'
import { useActivityCommits } from '../features/dashboard/queries'
import { groupCommitsByDay } from '../lib/commitGroups'
import { formatDateKey, dateKeyInTimeZone } from '../lib/dates'

const Commits = () => {
  usePageTitle('Commits · LevelGit')
  const { user, profile } = useAuth()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const targetCommitId = searchParams.get('commit')
  const timeZone = getProfileTimeZone(profile)
  const todayKey = todayKeyInTimeZone(timeZone)
  const [search, setSearch] = useState('')
  const [skillId, setSkillId] = useState('')
  const [dateRange, setDateRange] = useState('all')
  const [dayKey, setDayKey] = useState('')
  const debouncedSearch = useDebouncedValue(search, 250)
  const [searchSheetOpen, setSearchSheetOpen] = useState(false)
  const [composer, setComposer] = useState({ open: false, commit: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [actionError, setActionError] = useState('')

  const skillsQuery = useSkills(user?.id)
  const skills = skillsQuery.data ?? []
  const activityQuery = useActivityCommits({ userId: user?.id, timeZone, todayKey })
  const commitsQuery = useCommits({ userId: user?.id, search: debouncedSearch, skillId, dateRange, dayKey, timeZone, todayKey })
  const targetCommitQuery = useCommitById(user?.id, targetCommitId)
  const deleteCommit = useDeleteCommit(user?.id)
  const commits = useMemo(() => {
    const rows = commitsQuery.data?.pages.flat() ?? []
    const target = targetCommitQuery.data
    if (target && !rows.some((commit) => commit.id === target.id)) rows.push(target)
    return [...rows].sort((a, b) => new Date(b.committed_at).getTime() - new Date(a.committed_at).getTime())
  }, [commitsQuery.data, targetCommitQuery.data])
  const groups = useMemo(() => groupCommitsByDay(commits, timeZone, todayKey), [commits, timeZone, todayKey])
  useEffect(() => {
    if (!targetCommitId || !targetCommitQuery.data) return undefined

    document.getElementById(`commit-${targetCommitId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })

    // Keep the deep-link highlight brief, then clean the URL so it does not
    // remain selected after the user has moved on.
    const timeoutId = window.setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('commit')
      navigate({
        pathname: location.pathname,
        search: nextParams.toString() ? `?${nextParams.toString()}` : '',
        hash: '',
      }, { replace: true })
    }, 4000)

    return () => window.clearTimeout(timeoutId)
  }, [targetCommitId, targetCommitQuery.data, commits, searchParams, navigate, location.pathname])
  const activityCommits = activityQuery.data ?? []
  const hasFilters = Boolean(search.trim() || skillId || dateRange !== 'all' || dayKey)
  const isLoading = commitsQuery.isLoading
  const isInitialError = commitsQuery.isError && !commitsQuery.data
  const matchLabel = isLoading ? 'Searching…' : commits.length === 0 ? 'No commits match' : `${commits.length} ${commits.length === 1 ? 'commit matches' : 'commits match'}${commitsQuery.hasNextPage ? '+' : ''}`
  const currentMonth = todayKey.slice(0, 7)
  const monthCommits = activityCommits.filter((commit) => dateKeyInTimeZone(commit.committed_at, timeZone).startsWith(currentMonth))
  const monthMinutes = monthCommits.reduce((total, commit) => total + (Number(commit.duration_minutes) || 0), 0)
  const summary = `${monthCommits.length} ${monthCommits.length === 1 ? 'commit' : 'commits'} · ${formatDuration(monthMinutes) || '0 min'} logged this month`

  const clearFilters = () => { setSearch(''); setSkillId(''); setDateRange('all'); setDayKey('') }
  const openCreate = () => { setActionError(''); setComposer({ open: true, commit: null }) }
  const openEdit = (commit) => { setActionError(''); setComposer({ open: true, commit }) }
  const closeComposer = () => setComposer({ open: false, commit: null })
  const confirmDelete = () => {
    if (!deleteTarget) return
    const target = deleteTarget
    setDeleteTarget(null)
    setActionError('')
    deleteCommit.mutate(target.id, { onError: (error) => setActionError(error?.message || 'Could not delete that commit. Please try again.') })
  }
  const skillOptions = [{ value: '', label: 'All skills' }, ...skills.map((skill) => ({ value: skill.id, label: skill.name }))]
  const selectedSkillName = skills.find((skill) => skill.id === skillId)?.name
  const emptyTitle = !hasFilters
    ? 'Your journal starts with one commit.'
    : dayKey
      ? `No commits on ${formatDateKey(dayKey)}.`
      : selectedSkillName && dateRange !== 'all'
        ? `No ${selectedSkillName} commits ${dateRange === 'today' ? 'today' : `in the last ${dateRange === '7d' ? '7' : '30'} days`}.`
        : selectedSkillName
          ? `No ${selectedSkillName} commits yet.`
          : 'No commits match those filters.'

  return (
    <div className="space-y-5">
      <header className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Commits</h1>
          <p className="mt-1 text-xs text-muted">{activityQuery.isLoading ? 'Your learning history' : summary}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => setSearchSheetOpen(true)} aria-label="Search and filter commits" aria-haspopup="dialog" className="relative inline-flex h-10 w-10 items-center justify-center rounded-input border border-border bg-surface text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent lg:hidden">
            <Search className="h-4 w-4"/>
            {hasFilters && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true"/>}
          </button>
          <Button size="md" onClick={openCreate} className="h-10 px-3 text-xs"><Plus className="h-4 w-4" aria-hidden="true"/>Log a commit</Button>
        </div>
      </header>

      <CommitsToolbar search={search} onSearchChange={setSearch} skillId={skillId} onSkillChange={setSkillId} dateRange={dateRange} onDateRangeChange={setDateRange} dayKey={dayKey} onDayClear={() => setDayKey('')} skillOptions={skillOptions} skillsLoading={skillsQuery.isLoading} onClear={clearFilters} hasFilters={hasFilters}/>
      <CommitsSearchSheet open={searchSheetOpen} onClose={() => setSearchSheetOpen(false)} search={search} onSearchChange={setSearch} skillId={skillId} onSkillChange={setSkillId} dateRange={dateRange} onDateRangeChange={setDateRange} dayKey={dayKey} onDayClear={() => setDayKey('')} skillOptions={skillOptions} skillsLoading={skillsQuery.isLoading} onClear={clearFilters} hasFilters={hasFilters} matchLabel={matchLabel}/>

      <ActivityStrip commits={activityCommits} timeZone={timeZone} todayKey={todayKey} selectedDay={dayKey} onDaySelect={(key) => { setDayKey(key); if (key) setDateRange('all') }} loading={activityQuery.isLoading}/>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <p className="text-xs text-muted" aria-live="polite">
          {isLoading ? 'Loading commits…' : matchLabel}
          {commitsQuery.isFetching && !isLoading && !commitsQuery.isFetchingNextPage ? <span className="ml-2 text-faint">Updating…</span> : null}
        </p>
        {dayKey && <span className="text-xs text-muted">{formatDateKey(dayKey)}</span>}
      </div>

      {actionError && <div role="alert" className="flex items-center justify-between gap-3 border-y border-danger/30 py-3 text-sm text-danger"><span>{actionError}</span><button type="button" onClick={() => setActionError('')} className="min-h-10 px-2 underline underline-offset-4">Dismiss</button></div>}

      {isInitialError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-5">
          <div><h2 className="text-sm font-semibold text-ink">We couldn't load your commits.</h2><p className="mt-1 text-xs text-muted">{commitsQuery.error?.message || 'Check your connection and try again.'}</p></div>
          <Button variant="secondary" onClick={() => commitsQuery.refetch()} className="h-9 text-xs"><RotateCcw className="h-3.5 w-3.5"/>Try again</Button>
        </div>
      ) : isLoading ? (
        <div role="status" aria-label="Loading commits" className="divide-y divide-border border-y border-border">
          {Array.from({ length: 8 }, (_, index) => <div key={index} className="space-y-2 px-2 py-3"><div className="h-4 w-2/5 animate-pulse rounded bg-surface-2"/><div className="h-3 w-4/5 animate-pulse rounded bg-surface-2"/><div className="h-3 w-1/3 animate-pulse rounded bg-surface-2"/></div>)}
        </div>
      ) : commits.length === 0 ? (
        <div className="border-y border-border py-12 text-center">
          <GitCommitHorizontal className="mx-auto h-5 w-5 text-faint" aria-hidden="true"/>
          <h2 className="mt-3 text-sm font-semibold text-ink">{emptyTitle}</h2>
          <p className="mx-auto mt-1 max-w-sm text-xs text-muted">{hasFilters ? 'Try a wider date range or remove a skill filter.' : 'Record what you learned, what you built, and the evidence behind it.'}</p>
          {hasFilters ? <button type="button" onClick={clearFilters} className="mt-4 min-h-10 text-xs text-muted underline underline-offset-4">Clear filters</button> : <Button variant="secondary" onClick={openCreate} className="mt-4">Log your first commit</Button>}
        </div>
      ) : (
        <div className="border-y border-border">
          {groups.map((group) => <section key={group.key} aria-label={group.label}>
            <DateGroupHeader label={group.label} countLabel={group.countLabel} durationLabel={group.durationLabel}/>
            {group.commits.map((commit) => <CommitRow key={commit.id} commit={commit} timeZone={timeZone} isHighlighted={commit.id === targetCommitId} onEdit={() => openEdit(commit)} onDelete={() => setDeleteTarget(commit)}/>)}
          </section>)}
          <div className="flex flex-col items-center gap-2 py-5">
            {commitsQuery.hasNextPage ? <Button variant="secondary" onClick={() => commitsQuery.fetchNextPage()} loading={commitsQuery.isFetchingNextPage} disabled={commitsQuery.isFetchingNextPage} className="h-9 px-4 text-xs">{commitsQuery.isFetchingNextPage ? 'Loading…' : 'Load older commits'}</Button> : commits.length > 0 ? <p className="text-xs text-faint">You’re up to date.</p> : null}
            {commitsQuery.isFetchNextPageError && <p role="alert" className="text-xs text-danger">Could not load more commits. <button type="button" onClick={() => commitsQuery.fetchNextPage()} className="underline underline-offset-4">Try again</button></p>}
          </div>
        </div>
      )}

      <CommitComposer open={composer.open} commit={composer.commit} onClose={closeComposer}/>
      <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete this commit?" variant="warning" confirmText="Delete commit" onConfirm={confirmDelete}>
        {deleteTarget ? <><span className="font-mono text-xs text-faint">{deleteTarget.short_hash}</span> — <span className="font-medium text-ink">{deleteTarget.title}</span> will be removed from your timeline, momentum, and skill levels. This can't be undone.</> : null}
      </Modal>
    </div>
  )
}
export default Commits
