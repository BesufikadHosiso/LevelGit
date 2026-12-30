import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowRight,
  Check,
  CircleAlert,
  GitCommitHorizontal,
  Globe,
  Lock,
  Plus,
  Target,
  TrendingUp,
} from 'lucide-react'
import PublicShell from '../components/layout/PublicShell'
import { LogoMark } from '../components/layout/Brand'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Pill from '../components/ui/Pill'
import { supabase, APP_URL } from '../lib/supabase'
import { useAuth } from '../app/useAuth'
import { slugifySkill, SUGGESTED_SKILLS } from '../lib/skills'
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
const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/
const GOAL_SUGGESTIONS = [
  'Become a full-stack developer.',
  'Master frontend engineering.',
  'Build AI-powered applications.',
  'Improve my problem-solving skills.',
]
const SKILL_SUGGESTIONS = ['TypeScript', 'JavaScript', 'React', 'Python', 'Node.js'].filter(
  (name) => SUGGESTED_SKILLS.includes(name),
)
const CYCLE = [
  { label: 'Focus', detail: 'Pick a skill and set aside time to learn.', icon: Target },
  { label: 'Commit', detail: 'Log what you built, with real evidence.', icon: GitCommitHorizontal },
  { label: 'Level up', detail: 'Watch your progress add up over time.', icon: TrendingUp },
]

const FieldError = ({ children }) => (
  <span className="inline-flex items-start gap-1.5">
    <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    <span>{children}</span>
  </span>
)

const Onboarding = () => {
  usePageTitle('Set up your profile · LevelGit')
  const navigate = useNavigate()
  const { user, profile, refreshProfile } = useAuth()
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState('')
  const [skillsError, setSkillsError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [recentSkill, setRecentSkill] = useState('')

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      username: profile?.username ?? '',
      display_name: profile?.display_name ?? '',
      goal: profile?.goal ?? '',
      is_public: profile?.is_public ?? false,
    },
  })

  const username = useWatch({ control, name: 'username' }) || ''
  const goal = useWatch({ control, name: 'goal' }) || ''
  const isPublic = useWatch({ control, name: 'is_public' })
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const publicBase = APP_URL.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const usernameReady = USERNAME_PATTERN.test(username.trim().toLowerCase())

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
    setRecentSkill(name)
    setSkillsError('')
  }

  const removeSkill = (name) => {
    setSkills((current) => current.filter((skill) => skill !== name))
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
    <PublicShell data-theme="dark">
      <div className="relative mx-auto w-full max-w-[1120px]">
        <div className="onboarding-glow" aria-hidden="true" />
        <div className="relative grid items-start gap-8 md:mx-auto md:max-w-[640px] lg:mx-0 lg:max-w-none lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12 xl:gap-16">
          <div className="lg:sticky lg:top-28">
            <LogoMark className="hidden h-10 w-10 lg:block" />
            <h1 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-ink sm:text-4xl lg:mt-6 lg:text-[2.75rem]">
              Your growth starts here.
            </h1>
            <p className="mt-3 max-w-md text-base leading-relaxed text-muted sm:mt-4">
              Create your developer profile, choose what you&apos;re learning, and start turning
              your progress into something you can see.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-ink lg:mt-10">
              <span>Focus</span>
              <ArrowRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Commit</span>
              <ArrowRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Level up</span>
            </div>

            <ol className="mt-6 hidden space-y-5 border-l border-border pl-6 lg:block">
              {CYCLE.map(({ label, detail, icon: Icon }) => (
                <li key={label} className="relative">
                  <span className="absolute -left-[2.0625rem] top-0.5 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-semibold text-ink">{label}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">{detail}</p>
                </li>
              ))}
            </ol>

            <p className="mt-6 hidden text-sm leading-relaxed text-faint lg:block">
              Private by default. Everything here can be changed later in settings.
            </p>
          </div>

          <Card padded={false} className="min-w-0 p-5 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Create your LevelGit profile">
              <section>
                <h2 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
                  Let&apos;s get to know you.
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Give your developer profile a name and tell us where you&apos;re heading.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <Input
                      label="Username"
                      placeholder="yourhandle"
                      autoComplete="username"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck="false"
                      error={errors.username?.message && <FieldError>{errors.username.message}</FieldError>}
                      {...register('username', {
                        setValueAs: (value) =>
                          typeof value === 'string' ? value.trim().toLowerCase() : value,
                      })}
                    />
                    <div className="mt-2 flex items-center gap-2 rounded-input border border-border bg-surface-2/60 px-3 py-2">
                      <span className="min-w-0 font-mono text-xs leading-relaxed text-muted break-all">
                        {publicBase}/u/
                        <span className={usernameReady ? 'font-medium text-ink' : 'text-faint'}>
                          {username.trim().toLowerCase() || 'yourhandle'}
                        </span>
                      </span>
                      {usernameReady && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-moss">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="sr-only">Username format is valid</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-faint">
                      This is your public identity. 3–24 lowercase letters, numbers, and underscores.
                    </p>
                  </div>

                  <Input
                    label={
                      <>
                        How should we call you?{' '}
                        <span className="font-normal text-muted">(optional)</span>
                      </>
                    }
                    placeholder="Ada Lovelace"
                    autoComplete="name"
                    error={errors.display_name?.message && <FieldError>{errors.display_name.message}</FieldError>}
                    {...register('display_name')}
                  />

                  <div>
                    <Input
                      label={
                        <>
                          What are you working toward?{' '}
                          <span className="font-normal text-muted">(optional)</span>
                        </>
                      }
                      hint="Tell us what you want to achieve as a developer."
                      textarea
                      rows={3}
                      placeholder="e.g. Become a job-ready full-stack developer"
                      error={errors.goal?.message && <FieldError>{errors.goal.message}</FieldError>}
                      {...register('goal')}
                    />
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {GOAL_SUGGESTIONS.map((suggestion) => {
                        const active = goal.trim() === suggestion
                        return (
                          <Pill
                            key={suggestion}
                            selected={active}
                            onClick={() =>
                              setValue('goal', active ? '' : suggestion, {
                                shouldDirty: true,
                                shouldValidate: true,
                              })
                            }
                            className="onboarding-chip text-xs"
                          >
                            {suggestion}
                          </Pill>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </section>

              <section className="mt-7 border-t border-border pt-7">
                <h2 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
                  What&apos;s on your learning list?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Choose the technologies and skills you want to track as you grow.
                </p>

                {skills.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {skills.map((name) => (
                      <Pill
                        key={name}
                        selected
                        onRemove={() => removeSkill(name)}
                        className={`onboarding-chip ${recentSkill === name ? 'motion-safe:animate-fade-rise' : ''}`}
                      >
                        {name}
                      </Pill>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
                  <Input
                    containerClassName="min-w-0 flex-1"
                    label="Add a skill"
                    placeholder="Type a skill and press Enter"
                    value={skillInput}
                    onChange={(event) => {
                      setSkillInput(event.target.value)
                      if (skillsError) setSkillsError('')
                    }}
                    onKeyDown={handleSkillKeyDown}
                    error={skillsError && <FieldError>{skillsError}</FieldError>}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      addSkill(skillInput)
                      setSkillInput('')
                    }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add
                  </Button>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-medium text-muted">Suggestions</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SKILL_SUGGESTIONS.map((name) => (
                      <Pill
                        key={name}
                        className="onboarding-chip"
                        selected={hasSkill(name)}
                        onClick={() => {
                          if (hasSkill(name)) removeSkill(name)
                          else addSkill(name)
                          setSkillInput('')
                        }}
                      >
                        {name}
                      </Pill>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-faint">
                    Optional. Skill XP comes from commits you log. Up to {MAX_SKILLS} skills.
                  </p>
                </div>
              </section>

              <section className="mt-7 border-t border-border pt-7">
                <fieldset>
                  <legend className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
                    Your profile, your choice.
                  </legend>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Choose whether other people can discover your learning progress.
                  </p>

                  <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                    <label className="relative cursor-pointer block">
                      <input
                        type="radio"
                        name="profile-visibility"
                        value="private"
                        checked={!isPublic}
                        onChange={() => setValue('is_public', false, { shouldDirty: true })}
                        className="peer sr-only"
                      />
                      <span className="block h-full rounded-input border border-border bg-surface-2/40 p-4 transition-colors duration-150 ease-standard hover:border-border-strong peer-checked:border-accent peer-checked:bg-accent-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        <span className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                            <Lock className="h-4 w-4 text-muted" aria-hidden="true" />
                            Private
                          </span>
                          {!isPublic && (
                            <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                          )}
                        </span>
                        <span className="mt-2 block text-sm leading-relaxed text-muted">
                          Only you can see your learning activity.
                        </span>
                      </span>
                    </label>

                    <label className="relative cursor-pointer block">
                      <input
                        type="radio"
                        name="profile-visibility"
                        value="public"
                        checked={Boolean(isPublic)}
                        onChange={() => setValue('is_public', true, { shouldDirty: true })}
                        className="peer sr-only"
                      />
                      <span className="block h-full rounded-input border border-border bg-surface-2/40 p-4 transition-colors duration-150 ease-standard hover:border-border-strong peer-checked:border-accent peer-checked:bg-accent-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        <span className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                            <Globe className="h-4 w-4 text-muted" aria-hidden="true" />
                            Public
                          </span>
                          {isPublic && (
                            <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                          )}
                        </span>
                        <span className="mt-2 block text-sm leading-relaxed text-muted">
                          Anyone with your profile link can see your commits, skills, and progress.
                        </span>
                      </span>
                    </label>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-faint">
                    You can switch this anytime in settings.
                  </p>
                </fieldset>
              </section>

              <section className="mt-7 border-t border-border pt-7">
                {formError && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2 rounded-input border border-danger/40 bg-danger/10 px-4 py-3 text-sm leading-relaxed text-danger"
                  >
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                {!usernameReady && !errors.username && (
                  <p className="mb-3 text-xs leading-relaxed text-faint">
                    Choose a username to create your profile.
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  fullWidth
                  loading={submitting}
                  disabled={submitting || !usernameReady}
                >
                  Create my profile
                  {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </Button>

                <p className="mt-4 text-center text-xs text-muted">
                  Timezone · <span className="font-mono">{timezone}</span>
                </p>
              </section>
            </form>
          </Card>
        </div>
      </div>
    </PublicShell>
  )
}

export default Onboarding
