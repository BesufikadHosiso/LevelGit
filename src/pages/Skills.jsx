import { useMemo, useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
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
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <div key={item.label} className="min-w-0">
            <dt className="text-[13px] text-muted">{item.label}</dt>
            <dd className="mt-1 text-[20px] font-semibold tracking-tight text-ink tabular-nums break-words">{item.value}</dd>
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

  const openCreate = () => {
    setForm({ mode: 'create' })
  }

  const openRename = (skill) => {
    setForm({ mode: 'rename', skill })
  }

  const closeForm = () => setForm(null)

  const submitSkill = async ({ name, startLevel }) => {
    if (!form) return { ok: false }
    if (form.mode === 'create') {
      const result = await perform(createSkill, { name, startLevel }, 'Skill created.', 'success')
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
    <div className="space-y-8">
      <div className="lg:hidden">
        <ProgressSwitch />
      </div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-headline font-semibold text-ink">Skills</h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Add the skills you want to track. Levels grow from commits you log.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Commit time is time tagged to this skill in commits. Focus session time is tracked on Stats.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create skill
        </Button>
      </header>


      {isError && (
        <Card>
          <h2 className="text-lg font-semibold text-ink">Skills could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Check your connection and reload the page. Your commits are safe.
          </p>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-5" role="status" aria-label="Loading skills">
          <Skeleton className="h-24 w-full rounded-card" />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-80 w-full rounded-card" />
            <Skeleton className="h-80 w-full rounded-card" />
            <Skeleton className="h-80 w-full rounded-card" />
          </div>
        </div>
      ) : !isError ? (
        <>
          {skills.length > 0 && <SkillSummary skills={skills} levels={levels} />}

          <section aria-labelledby="skill-cards-heading" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="skill-cards-heading" className="text-xl font-semibold tracking-tight text-ink">
                  Your skills
                </h2>
                <p className="mt-1 text-sm text-muted">
                  XP is earned when a commit is tagged with a skill.
                </p>
              </div>
              <Badge color="neutral">{visibleSkills.length} shown</Badge>
            </div>

            {skills.length > 3 && (
              <search>
                <Input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  label="Find a skill"
                  placeholder="Search your skills"
                  className="max-w-sm"
                />
              </search>
            )}

            {visibleSkills.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
