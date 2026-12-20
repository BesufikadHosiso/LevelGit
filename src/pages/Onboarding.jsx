import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus } from 'lucide-react'
import PublicShell from '../components/layout/PublicShell'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Pill from '../components/ui/Pill'
import { supabase } from '../lib/supabase'
import { useAuth } from '../app/useAuth'
import { SUGGESTED_SKILLS, slugifySkill } from '../lib/skills'
import { captureReferral, clearReferral, readReferral } from '../lib/referral'
import { usePageTitle } from '../lib/usePageTitle'

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'At least 3 characters.')
    .max(24, 'At most 24 characters.')
    .regex(/^[a-z0-9_]+$/, 'Use lowercase letters, numbers, and underscores only.'),
  display_name: z.string().trim().max(80, 'Keep it under 80 characters.'),
  goal: z.string().trim().max(280, 'Keep it under 280 characters.'),
  is_public: z.boolean(),
})

const MAX_SKILLS = 12

const Onboarding = () => {
  usePageTitle('Set up your profile · LevelGit')
  const navigate = useNavigate()
  const { user, profile, refreshProfile } = useAuth()
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState('')
  const [skillsError, setSkillsError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      username: profile?.username ?? '',
      display_name: profile?.display_name ?? '',
      goal: profile?.goal ?? '',
      is_public: profile?.is_public ?? false,
    },
  })

  useEffect(() => {
    if (!user) return
    let active = true
    supabase
      .from('skills')
      .select('name')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (!active || !data?.length) return
        setSkills((current) => {
          const merged = [...data.map((skill) => skill.name)]
          current.forEach((name) => {
            if (!merged.some((existing) => existing.toLowerCase() === name.toLowerCase())) {
              merged.push(name)
            }
          })
          return merged
        })
      })
    return () => {
      active = false
    }
  }, [user])

  const hasSkill = (name) => skills.some((skill) => skill.toLowerCase() === name.toLowerCase())

  const addSkill = (raw) => {
    const name = raw.trim().replace(/\s+/g, ' ')
    if (!name) return
    if (name.length > 40) {
      setSkillsError('Keep skill names under 40 characters.')
      return
    }
    if (hasSkill(name)) {
      setSkillsError('')
      return
    }
    if (skills.length >= MAX_SKILLS) {
      setSkillsError(`You can start with up to ${MAX_SKILLS} skills.`)
      return
    }
    setSkills((current) => [...current, name])
    setSkillsError('')
  }

  const removeSkill = (name) => {
    setSkills((current) => current.filter((skill) => skill !== name))
  }

  const toggleSuggestion = (name) => {
    if (hasSkill(name)) {
      removeSkill(skills.find((skill) => skill.toLowerCase() === name.toLowerCase()))
    } else {
      addSkill(name)
    }
  }

  const handleSkillKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addSkill(skillInput)
      setSkillInput('')
    }
  }

  const onSubmit = async (values) => {
    setFormError('')
    if (!user) return
    if (skills.length === 0) {
      setSkillsError('Add at least one skill you are learning.')
      return
    }
    setSubmitting(true)
    try {
      // Upsert the profile before touching skills so the skills.user_id foreign
      // key is valid even if an older auth user was created before the
      // handle_new_user trigger existed. Keep onboarded=false until skills are
      // saved so a partial failure leaves the user safely on onboarding.
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      const referral = captureReferral(window.location.search) || readReferral()
      const referredBy = referral && referral !== values.username ? referral : null
      const { error: profileError } = await supabase.from('profiles').upsert(
        {
          id: user.id,
          username: values.username,
          display_name: values.display_name || null,
          goal: values.goal || null,
          is_public: values.is_public,
          timezone,
          referred_by: referredBy,
        },
        { onConflict: 'id' },
      )

      if (profileError) {
        if (profileError.code === '23505') {
          setError('username', {
            type: 'manual',
            message: 'That username is already taken. Try another.',
          })
          return
        }
        if (profileError.code === '23514') {
          setError('username', {
            type: 'manual',
            message: 'Username must be 3–24 lowercase letters, numbers, or underscores.',
          })
          return
        }
        throw profileError
      }

      const { data: existing, error: existingError } = await supabase
        .from('skills')
        .select('name')
        .eq('user_id', user.id)
      if (existingError) throw existingError
      const existingSet = new Set((existing ?? []).map((skill) => skill.name.toLowerCase()))
      const newSkills = skills
        .filter((name) => !existingSet.has(name.toLowerCase()))
        .map((name) => ({
          user_id: user.id,
          name,
          slug: slugifySkill(name),
          color_key: 'indigo',
        }))
      if (newSkills.length > 0) {
        const { error: insertError } = await supabase.from('skills').insert(newSkills)
        if (insertError) throw insertError
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ onboarded: true })
        .eq('id', user.id)
      if (updateError) throw updateError

      await refreshProfile()
      clearReferral()
      navigate('/today', { replace: true })
    } catch (error) {
      console.error('Onboarding failed:', error)
      setFormError(error?.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Set up your developer profile
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
          Pick a handle, tell us what you&apos;re working toward, and choose the skills you&apos;re
          building. Everything here can be changed later.
        </p>

        {formError && (
          <div
            role="alert"
            className="mt-5 rounded-input border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4">
          <Card className="space-y-5">
            <h2 className="text-base font-semibold text-ink">Identity</h2>
            <Input
              label="Username"
              placeholder="yourhandle"
              autoComplete="username"
              hint="Your public profile lives at /u/username. 3–24 lowercase letters, numbers, underscores."
              error={errors.username?.message}
              {...register('username', {
                setValueAs: (value) =>
                  typeof value === 'string' ? value.trim().toLowerCase() : value,
              })}
            />
            <Input
              label="Display name"
              placeholder="Ada Lovelace"
              autoComplete="name"
              error={errors.display_name?.message}
              {...register('display_name')}
            />
            <Input
              label="Learning goal"
              textarea
              rows={2}
              placeholder="e.g. Become a job-ready full-stack developer"
              hint="Optional — shown on your public profile."
              error={errors.goal?.message}
              {...register('goal')}
            />
          </Card>

          <Card className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Skills you&apos;re learning</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Commits tagged with these skills will level them up.
              </p>
            </div>

            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {skills.map((name) => (
                  <Pill key={name} selected onRemove={() => removeSkill(name)}>
                    {name}
                  </Pill>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
              <Input
                containerClassName="flex-1"
                aria-label="Add a skill"
                placeholder="Type a skill and press Enter"
                value={skillInput}
                onChange={(event) => {
                  setSkillInput(event.target.value)
                  if (skillsError) setSkillsError('')
                }}
                onKeyDown={handleSkillKeyDown}
                error={skillsError}
              />
              <Button
                type="button"
                variant="secondary"
                className="sm:mt-0"
                onClick={() => {
                  addSkill(skillInput)
                  setSkillInput('')
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add
              </Button>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-ink">Suggestions</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_SKILLS.map((name) => (
                  <Pill
                    key={name}
                    selected={hasSkill(name)}
                    onClick={() => toggleSuggestion(name)}
                  >
                    {name}
                  </Pill>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                {...register('is_public')}
              />
              <span>
                <span className="block text-sm font-medium text-ink">
                  Make my profile public
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">
                  Anyone with the link can see your commits, skill levels, and contribution graph.
                  You can turn this off anytime in settings.
                </span>
              </span>
            </label>
          </Card>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="hidden text-xs text-muted sm:block">
              Timezone · {Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'}
            </p>
            <Button
              type="submit"
              size="lg"
              loading={submitting}
              disabled={submitting}
              className="w-full sm:w-auto"
            >
              Enter LevelGit
            </Button>
          </div>
        </form>
      </div>
    </PublicShell>
  )
}

export default Onboarding
