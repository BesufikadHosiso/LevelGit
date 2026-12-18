import { useMemo, useState } from 'react'
import { Compass } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import Input from '../ui/Input'
import Select from '../ui/Select'
import OfficialPathCard from './OfficialPathCard'
import PathDialog from './PathDialog'
import {
  filterOfficialPaths,
  OFFICIAL_LANGUAGES,
  PATH_LEVELS,
} from '../../data/officialPaths'

const LEVEL_OPTIONS = [
  { value: '', label: 'All levels' },
  ...PATH_LEVELS.map((level) => ({ value: level.value, label: level.label })),
]
const LANGUAGE_OPTIONS = [
  { value: '', label: 'All languages' },
  ...OFFICIAL_LANGUAGES.map((language) => ({ value: language, label: language })),
]

const ExplorePathsDialog = ({
  isOpen,
  onClose,
  joinedRows,
  joiningId,
  onJoin,
  onOpen,
}) => {
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('')
  const [level, setLevel] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [joinNotice, setJoinNotice] = useState('')
  const [joinError, setJoinError] = useState('')

  const catalog = useMemo(
    () => filterOfficialPaths({ query, level, language }),
    [query, level, language],
  )
  const selected =
    catalog.find((path) => path.templateId === selectedId) ?? catalog[0] ?? null

  const clearFilters = () => {
    setQuery('')
    setLanguage('')
    setLevel('')
    setSelectedId('')
    setJoinNotice('')
    setJoinError('')
  }

  const handleJoin = async (path) => {
    setJoinNotice('')
    setJoinError('')
    const result = await onJoin(path)
    if (result?.ok) {
      setJoinNotice('Added to your paths.')
    } else {
      setJoinError(result?.error || 'That path could not be added.')
    }
  }

  return (
    <PathDialog
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Explore paths"
      description="Find a beginner, intermediate, or advanced path built from official documentation."
    >
      <search>
        <form className="grid gap-3 sm:grid-cols-3" onSubmit={(event) => event.preventDefault()}>
          <Input
            label="Search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSelectedId('')
              setJoinNotice('')
              setJoinError('')
            }}
            placeholder="Language or topic"
            autoFocus
            data-autofocus
          />
          <Select
            label="Language"
            value={language}
            onChange={(event) => {
              setLanguage(event.target.value)
              setSelectedId('')
              setJoinNotice('')
              setJoinError('')
            }}
            options={LANGUAGE_OPTIONS}
          />
          <Select
            label="Level"
            value={level}
            onChange={(event) => {
              setLevel(event.target.value)
              setSelectedId('')
              setJoinNotice('')
              setJoinError('')
            }}
            options={LEVEL_OPTIONS}
          />
        </form>
      </search>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-muted">
          {catalog.length} {catalog.length === 1 ? 'path' : 'paths'}
        </p>
        {(query || language || level) && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {joinNotice && (
        <p role="status" className="mt-3 rounded-input bg-moss-soft px-4 py-2.5 text-sm text-ink">
          {joinNotice}
        </p>
      )}
      {joinError && (
        <p role="alert" className="mt-3 rounded-input border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm text-danger">
          {joinError}
        </p>
      )}

      {catalog.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matches"
          description="Try a language name, a level, or a shorter keyword."
          className="mt-4"
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <ul className="max-h-[46dvh] space-y-2 overflow-y-auto overscroll-contain pr-1" aria-label="Official paths">
            {catalog.map((path) => {
              const isSelected = selected?.templateId === path.templateId
              const joined = joinedRows.get(path.templateId)
              return (
                <li key={path.templateId}>
                  <button
                    type="button"
                    aria-current={isSelected ? 'true' : undefined}
                    onClick={() => {
                      setSelectedId(path.templateId)
                      setJoinNotice('')
                      setJoinError('')
                    }}
                    className={`flex w-full cursor-pointer flex-col gap-1.5 rounded-input border px-3.5 py-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      isSelected
                        ? 'border-indigo/40 bg-indigo-soft'
                        : 'border-border bg-surface hover:bg-surface-2'
                    }`}
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      <Badge color="neutral">{path.language}</Badge>
                      <Badge color="indigo">{path.levelLabel}</Badge>
                      {joined && <Badge color="moss">Added</Badge>}
                    </span>
                    <span className="text-sm font-semibold text-ink">{path.title}</span>
                    <span className="text-xs text-muted">{path.steps.length} steps</span>
                  </button>
                </li>
              )
            })}
          </ul>

          {selected && (
            <OfficialPathCard
              key={selected.templateId}
              path={selected}
              joinedStatus={joinedRows.get(selected.templateId)?.status}
              joining={joiningId === selected.templateId}
              onJoin={() => handleJoin(selected)}
              onOpen={() => onOpen(selected)}
            />
          )}
        </div>
      )}
    </PathDialog>
  )
}

export default ExplorePathsDialog
