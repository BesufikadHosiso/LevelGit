import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Sparkles } from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Skeleton from '../components/ui/Skeleton'
import SkillCard from '../components/skills/SkillCard'
import SkillFormDialog from '../components/skills/SkillFormDialog'
import CommitComposer from '../components/commits/CommitComposer'
import CommitDetailDialog from '../components/commits/CommitDetailDialog'
import ProgressSwitch from '../components/layout/ProgressSwitch'
import { useAuth } from '../app/useAuth'
import { usePageTitle } from '../lib/usePageTitle'
import { formatCount, formatDuration, getProfileTimeZone } from '../lib/dates'
import {
  useCommitsWithSkills,
  useCreateSkill,
  useDeleteSkill,
  useRenameSkill,
  useSkillLevels,
  useSkills,
} from '../features/skills/queries'

const SkillSummary = ({ skills, levels }) => {
  const totalXp = levels.reduce((total, level) => total + (Number(level.xp) || 0), 0)
  const totalMinutes = levels.reduce(
    (total, level) => total + (Number(level.total_minutes) || 0),
    0,
  )

  const items = [
    { label: 'Skills', value: formatCount(skills.length) },
    { label: 'XP', value: formatCount(totalXp) },
    { label: 'Commit time', value: formatDuration(totalMinutes) || '—' },
  ]

  return (
    <section aria-label="Skills summary" className="border-y border-border py-4">
      <dl className="grid grid-cols-3 gap-x-4 gap-y-3">
        {items.map((item) => (
          <div key={item.label} className="min-w-0">
            <dt className="text-xs text-muted sm:text-[13px]">{item.label}</dt>
            <dd className="mt-1 break-words text-lg font-semibold tracking-tight text-ink tabular-nums sm:text-xl">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const Skills = () => {
  usePageTitle('Skills · LevelGit')
  const { user, profile } = useAuth()
  const userId = user?.id
  const navigate = useNavigate()
  const timeZone = getProfileTimeZone(profile)

  const skillsQuery = useSkills(userId)
  const levelsQuery = useSkillLevels(userId)
  const commitsQuery = useCommitsWithSkills(userId)

  const createSkill = useCreateSkill(userId)
  const renameSkill = useRenameSkill(userId)
  const deleteSkill = useDeleteSkill(userId)

  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null)
  const [sortBy, setSortBy] = useState('recent')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [selectedCommit, setSelectedCommit] = useState(null)
  const toast = useToast()

  const skills = useMemo(() => skillsQuery.data ?? [], [skillsQuery.data])
  const levels = useMemo(() => levelsQuery.data ?? [], [levelsQuery.data])
  const commits = useMemo(() => commitsQuery.data ?? [], [commitsQuery.data])

  const levelsById = useMemo(
    () => new Map(levels.map((level) => [level.skill_id, level])),
    [levels],
  )

  const recentBySkill = useMemo(() => {
    const bySkill = new Map()
    for (const commit of commits) {
      for (const skill of commit.skills ?? []) {
        if (!bySkill.has(skill.id)) bySkill.set(skill.id, [])
        const recent = bySkill.get(skill.id)
        if (recent.length < 1) recent.push(commit)
      }
    }
    return bySkill
  }, [commits])

  const visibleSkills = useMemo(() => {
    const term = search.trim().toLowerCase()
    return skills
      .filter((skill) => !term || skill.name.toLowerCase().includes(term))
      .map((skill) => ({ skill, level: levelsById.get(skill.id) }))
      .sort((a, b) => {
        if (sortBy === 'name') return a.skill.name.localeCompare(b.skill.name)
        const aDate = a.level?.last_committed_at ? new Date(a.level.last_committed_at).getTime() : 0
        const bDate = b.level?.last_committed_at ? new Date(b.level.last_committed_at).getTime() : 0
        return bDate - aDate || a.skill.name.localeCompare(b.skill.name)
      })
  }, [skills, levelsById, search, sortBy])

  const isLoading = skillsQuery.isLoading || levelsQuery.isLoading
  const isError = skillsQuery.isError || levelsQuery.isError
  const busy =
    createSkill.isPending || renameSkill.isPending || deleteSkill.isPending

  const perform = async (mutation, variables, message, variant = 'success') => {
    try {
      await mutation.mutateAsync(variables)
      toast[variant](message)
      return { ok: true }
    } catch (error) {
      const text = error?.message || 'That change could not be saved. Try again.'
      toast.error(text)
      return { ok: false, error: text }
    }
  }

  const openCreate = () => setForm({ mode: 'create' })
  const openRename = (skill) => setForm({ mode: 'rename', skill })
  const openCommitEdit = () => {
    if (!selectedCommit) return
    setForm({ mode: 'edit-commit', commit: selectedCommit })
    setSelectedCommit(null)
  }
  const viewCommitInTimeline = () => {
    if (!selectedCommit) return
    const commitId = selectedCommit.id
    setSelectedCommit(null)
    navigate(`/commits?commit=${encodeURIComponent(commitId)}#commit-${encodeURIComponent(commitId)}`)
  }
  const closeForm = () => setForm(null)

  const submitSkill = async ({ name, startLevel }) => {
    if (!form) return { ok: false }
    if (form.mode === 'create') {
      const result = await perform(createSkill, { name, startLevel }, 'Skill created.')
      if (result.ok) closeForm()
      return result
    }
    const result = await perform(
      renameSkill,
      { skillId: form.skill.id, name },
      'Skill updated.',
      'info',
    )
    if (result.ok) closeForm()
    return result
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    const target = deleteTarget
    setDeleteTarget(null)
    await perform(deleteSkill, target.id, `${target.name} was deleted.`, 'warning')
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="lg:hidden">
        <ProgressSwitch />
      </div>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 max-w-2xl">
          <h1 className="text-headline font-semibold text-ink">Skills</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            Levels grow from your commits.
          </p>
        </div>
        <Button onClick={openCreate} className="w-full shrink-0 sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create skill
        </Button>
      </header>

      {isError && (
        <Card className="border-danger/30">
          <h2 className="text-base font-semibold text-ink">Skills could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Check your connection and reload the page. Your commits are safe.
          </p>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-5" role="status" aria-label="Loading skills">
          <Skeleton className="h-24 w-full rounded-card" />
          <div className="space-y-4 border-y border-border py-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="grid gap-4 border-b border-border pb-4 last:border-0 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-16 w-full rounded-input" />
                <Skeleton className="h-16 w-full rounded-input" />
                <Skeleton className="h-16 w-full rounded-input lg:col-span-1" />
              </div>
            ))}
          </div>
        </div>
      ) : !isError ? (
        <>
          {skills.length > 0 && <SkillSummary skills={skills} levels={levels} />}

          <section aria-labelledby="skill-list-heading" className="space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="skill-list-heading" className="text-xl font-semibold tracking-tight text-ink">
                Your skills
              </h2>
              <div className="flex items-center gap-2">
                {skills.length >= 8 && (
                  <div className="w-44">
                    <Input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      aria-label="Search skills"
                      placeholder="Search skills"
                    />
                  </div>
                )}
                <label className="flex min-h-10 items-center gap-2 text-xs text-muted">
                  <span>Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    aria-label="Sort skills"
                    className="min-h-10 rounded-input border border-border bg-surface px-2 text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <option value="recent">Recent</option>
                    <option value="name">Name</option>
                  </select>
                </label>
              </div>
            </div>

            {visibleSkills.length > 0 ? (
              <div className="overflow-visible border-y border-border">
                <div
                  aria-hidden="true"
                  className="hidden grid-cols-[minmax(0,1fr)_minmax(13rem,.9fr)_minmax(0,1.15fr)] gap-6 border-b border-border py-3 pl-3 pr-10 text-xs font-medium uppercase tracking-[0.08em] text-faint sm:pl-4 xl:grid"
                >
                  <span>Skill</span>
                  <span>Progress</span>
                  <span>Recent work</span>
                </div>
                <div className="divide-y divide-border">
                  {visibleSkills.map(({ skill, level }) => (
                    <SkillCard
                      key={skill.id}
                      skill={skill}
                      level={level}
                      recentCommit={(recentBySkill.get(skill.id) ?? [])[0] ?? null}
                      timeZone={timeZone}
                      onRename={openRename}
                      onDelete={setDeleteTarget}
                      onAddCommit={(skill) => setForm({ mode: 'commit', prefill: { skill_ids: [skill.id] } })}
                      onOpenCommit={setSelectedCommit}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState
                icon={Sparkles}
                title={search ? 'No skill matches' : 'No skills yet'}
                description={
                  search
                    ? 'Try a shorter name or clear the search.'
                    : 'Create a skill, then tag it on a commit to start its level.'
                }
                action={
                  search ? (
                    <Button variant="secondary" onClick={() => setSearch('')}>
                      Clear search
                    </Button>
                  ) : (
                    <Button onClick={openCreate}>Create skill</Button>
                  )
                }
              />
            )}
          </section>
        </>
      ) : null}

      {(form?.mode === 'create' || form?.mode === 'rename') && (
        <SkillFormDialog
          key={form.mode === 'rename' ? form.skill.id : 'create'}
          isOpen
          onClose={closeForm}
          skill={form.mode === 'rename' ? form.skill : null}
          onSubmit={submitSkill}
          busy={busy}
        />
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        variant="warning"
        title="Delete skill?"
        confirmText="Delete skill"
        onConfirm={confirmDelete}
      >
        {`Deleting ${deleteTarget?.name ?? 'this skill'} removes its tag from past commits. Your commits and their XP stay in your timeline.`}
      </Modal>
      <CommitDetailDialog
        commit={selectedCommit}
        timeZone={timeZone}
        onClose={() => setSelectedCommit(null)}
        onEdit={openCommitEdit}
        onViewTimeline={viewCommitInTimeline}
      />
      {(form?.mode === 'commit' || form?.mode === 'edit-commit') && (
        <CommitComposer
          open
          commit={form.mode === 'edit-commit' ? form.commit : null}
          prefill={form.prefill}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  )
}

export default Skills
