import { useMemo, useState } from 'react'
import { Plus, Search, Sparkles } from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Skeleton from '../components/ui/Skeleton'
import SkillCard from '../components/skills/SkillCard'
import SkillFormDialog from '../components/skills/SkillFormDialog'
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
  const totalCommits = levels.reduce(
    (total, level) => total + (Number(level.commit_count) || 0),
    0,
  )
  const totalMinutes = levels.reduce(
    (total, level) => total + (Number(level.total_minutes) || 0),
    0,
  )
  const activeSkills = levels.filter((level) => Number(level.xp) > 0).length

  const items = [
    { label: 'Skills', value: formatCount(skills.length) },
    { label: 'Active skills', value: formatCount(activeSkills) },
    { label: 'Skill commits', value: formatCount(totalCommits) },
    { label: 'Skill XP', value: formatCount(totalXp) },
    { label: 'Commit time', value: formatDuration(totalMinutes) || '—' },
  ]

  return (
    <section aria-label="Skills summary" className="border-y border-border py-4">
      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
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
  const timeZone = getProfileTimeZone(profile)

  const skillsQuery = useSkills(userId)
  const levelsQuery = useSkillLevels(userId)
  const commitsQuery = useCommitsWithSkills(userId)

  const createSkill = useCreateSkill(userId)
  const renameSkill = useRenameSkill(userId)
  const deleteSkill = useDeleteSkill(userId)

  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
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
        if (recent.length < 2) recent.push(commit)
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
        const xpDifference = (b.level?.xp ?? 0) - (a.level?.xp ?? 0)
        return xpDifference || a.skill.name.localeCompare(b.skill.name)
      })
  }, [skills, levelsById, search])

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
            Build a record of what you are learning, one commit at a time.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
            Skill time comes from commits tagged with each skill. Focus session time is tracked on Stats.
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h2 id="skill-list-heading" className="text-xl font-semibold tracking-tight text-ink">
                  Your skills
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Progress is earned through commits tagged with a skill.
                </p>
              </div>
              <Badge color="neutral" className="self-start sm:self-auto">
                {visibleSkills.length} of {skills.length} shown
              </Badge>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:max-w-sm">
                <Input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  label="Find a skill"
                  placeholder="Search your skills"
                />
              </div>
              <p className="text-xs text-muted">
                Sorted by XP · Highest progress first
              </p>
            </div>

            {visibleSkills.length > 0 ? (
              <div className="overflow-visible border-y border-border">
                <div
                  aria-hidden="true"
                  className="hidden grid-cols-[minmax(0,1.1fr)_minmax(11rem,.85fr)_minmax(0,1.15fr)_2.75rem] gap-5 border-b border-border py-3 text-[11px] font-medium uppercase tracking-[0.08em] text-faint xl:grid"
                >
                  <span>Skill</span>
                  <span>Progress</span>
                  <span>Recent work</span>
                  <span />
                </div>
                <div className="divide-y divide-border">
                  {visibleSkills.map(({ skill, level }) => (
                    <SkillCard
                      key={skill.id}
                      skill={skill}
                      level={level}
                      recentCommits={recentBySkill.get(skill.id) ?? []}
                      timeZone={timeZone}
                      onRename={openRename}
                      onDelete={setDeleteTarget}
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

      {form && (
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
    </div>
  )
}

export default Skills
