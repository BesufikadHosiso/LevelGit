import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, CircleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import Button from '../components/ui/Button'
import { supabase, APP_URL } from '../lib/supabase'
import { useAuth } from '../app/useAuth'
import { slugifySkill, SUGGESTED_SKILLS } from '../lib/skills'
import { captureReferral, clearReferral, readReferral } from '../lib/referral'
import { usePageTitle } from '../lib/usePageTitle'
import OnboardingLayout from '../features/onboarding/components/OnboardingLayout'
import StepIndicator from '../features/onboarding/components/StepIndicator'
import ProfileStep from '../features/onboarding/components/ProfileStep'
import SkillsStep from '../features/onboarding/components/SkillsStep'
import PrivacyStep from '../features/onboarding/components/PrivacyStep'

const schema = z.object({
  username: z.string().trim().min(3, 'At least 3 characters.').max(24, 'At most 24 characters.').regex(/^[a-z0-9_]+$/, 'Use lowercase letters, numbers, and underscores only.'),
  display_name: z.string().trim().max(80, 'Keep it under 80 characters.'),
  goal: z.string().trim().max(280, 'Keep it under 280 characters.'),
  is_public: z.boolean(),
})

const MAX_SKILLS = 12
const EMPTY_VALUES = {}
const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/
const GOAL_SUGGESTIONS = [
  'Become a full-stack developer.',
  'Master frontend engineering.',
  'Build AI-powered applications.',
  'Improve my problem-solving skills.',
]
const SKILL_SUGGESTIONS = ['TypeScript', 'JavaScript', 'React', 'Python', 'Node.js'].filter((name) => SUGGESTED_SKILLS.includes(name))
const DRAFT_PREFIX = 'levelgit-onboarding:'

function readDraft(userId) {
  if (!userId || typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(`${DRAFT_PREFIX}${userId}`)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

function clearDraft(userId) {
  if (!userId || typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(`${DRAFT_PREFIX}${userId}`)
  } catch {
    // Storage may be unavailable in private browsing.
  }
}

const Onboarding = () => {
  usePageTitle('Set up your profile · LevelGit')
  const navigate = useNavigate()
  const { user, refreshProfile } = useAuth()
  const [initialDraft] = useState(() => readDraft(user?.id))
  const [step, setStep] = useState(() => Math.min(3, Math.max(1, Number(initialDraft?.step) || 1)))
  const [skills, setSkills] = useState(() => Array.isArray(initialDraft?.skills) ? initialDraft.skills : [])
  const [skillInput, setSkillInput] = useState('')
  const [skillsError, setSkillsError] = useState('')
  const [formError, setFormError] = useState('')
  const [usernameStatus, setUsernameStatus] = useState('idle')
  const usernameCheckSequence = useRef(0)
  const [submitting, setSubmitting] = useState(false)
  const [signOutLoading, setSignOutLoading] = useState(false)
  const submitLock = useRef(false)
  const stepContentRef = useRef(null)
  const completed = useRef(false)

  const providerName = user?.user_metadata?.full_name || user?.user_metadata?.name || ''
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    getFieldState,
    trigger,
    getValues,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      // Do not reuse a generated username/display name that may contain email data.
      username: typeof initialDraft?.values?.username === 'string' ? initialDraft.values.username : '',
      display_name: typeof initialDraft?.values?.display_name === 'string' ? initialDraft.values.display_name : providerName,
      goal: typeof initialDraft?.values?.goal === 'string' ? initialDraft.values.goal : '',
      is_public: initialDraft?.values?.is_public === true,
    },
  })

  const values = useWatch({ control }) ?? EMPTY_VALUES
  const username = values.username || ''
  const displayName = values.display_name || ''
  const goal = values.goal || ''
  const isPublic = values.is_public === true
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const publicBase = APP_URL.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const profileUrl = `${publicBase}/u/${username.trim().toLowerCase() || 'yourhandle'}`

  useEffect(() => {
    const normalizedUsername = username.trim().toLowerCase()
    const sequence = ++usernameCheckSequence.current
    let active = true
    let statusTimeoutId

    if (!normalizedUsername) {
      statusTimeoutId = window.setTimeout(() => {
        if (active) setUsernameStatus('idle')
      }, 0)
      return () => {
        active = false
        window.clearTimeout(statusTimeoutId)
      }
    }

    if (!USERNAME_PATTERN.test(normalizedUsername)) {
      statusTimeoutId = window.setTimeout(() => {
        if (active) setUsernameStatus('invalid')
      }, 0)
      return () => {
        active = false
        window.clearTimeout(statusTimeoutId)
      }
    }

    statusTimeoutId = window.setTimeout(() => {
      if (active) setUsernameStatus('checking')
    }, 0)

    const timeoutId = window.setTimeout(async () => {
      const { data, error } = await supabase.rpc('is_username_available', {
        p_username: normalizedUsername,
      })

      if (!active || sequence !== usernameCheckSequence.current) return

      if (error) {
        console.error('Username availability check failed:', error)
        setUsernameStatus('unavailable')
        return
      }

      setUsernameStatus(data === true ? 'available' : 'taken')
    }, 450)

    return () => {
      active = false
      window.clearTimeout(statusTimeoutId)
      window.clearTimeout(timeoutId)
    }
  }, [username, user?.id])

  useEffect(() => {
    if (!user) return
    let active = true
    supabase
      .from('skills')
      .select('name')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (!active || error || !data?.length) return
        setSkills((current) => {
          const merged = data.map((skill) => skill.name)
          current.forEach((name) => {
            if (!merged.some((existing) => existing.toLowerCase() === name.toLowerCase())) merged.push(name)
          })
          return merged.slice(0, MAX_SKILLS)
        })
      })
    return () => { active = false }
  }, [user])

  useEffect(() => {
    if (!user || completed.current) return
    try {
      window.localStorage.setItem(`${DRAFT_PREFIX}${user.id}`, JSON.stringify({
        step,
        values: getValues(),
        skills,
      }))
    } catch {
      // The flow remains usable if browser storage is disabled.
    }
  }, [user, step, skills, values, getValues])

  useEffect(() => {
    const currentState = window.history.state || {}
    const hasMatchingOnboardingEntry = currentState.onboardingFlow === true
      && Number(currentState.onboardingStep) === step

    // A saved draft can restore step 2 or 3 in a fresh tab, where no
    // onboarding history entries exist. Seed those entries so browser Back
    // still moves through the onboarding steps instead of leaving the page.
    if (!hasMatchingOnboardingEntry) {
      window.history.replaceState({
        ...currentState,
        onboardingFlow: true,
        onboardingStep: 1,
      }, '')

      for (let nextStep = 2; nextStep <= step; nextStep += 1) {
        window.history.pushState({
          onboardingFlow: true,
          onboardingStep: nextStep,
        }, '')
      }
    }

    const handlePopState = (event) => {
      const previousStep = Number(event.state?.onboardingStep)
      setStep(
        event.state?.onboardingFlow === true && previousStep >= 1 && previousStep <= 3
          ? previousStep
          : 1,
      )
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
    // The listener reads the state carried by each browser-history entry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (step === 1 && errors.username) setFocus('username')
  }, [step, errors.username, setFocus])

  useEffect(() => {
    const element = stepContentRef.current
    if (!element) return undefined

    if (typeof IntersectionObserver === 'undefined') {
      element.classList.add('is-visible')
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      element.classList.add('is-visible')
      observer.disconnect()
    }, { threshold: 0.01 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [step])

  const goToStep = (nextStep) => {
    const boundedStep = Math.min(3, Math.max(1, nextStep))
    if (boundedStep === step) return
    window.history.pushState({ onboardingFlow: true, onboardingStep: boundedStep }, '')
    setStep(boundedStep)
    setFormError('')
  }

  const goBack = () => {
    if (step > 1) window.history.back()
  }

  const handleProfileNext = async () => {
    const valid = await trigger(['username', 'display_name', 'goal'])
    if (!valid) {
      const firstInvalid = ['username', 'display_name', 'goal'].find((field) => getFieldState(field).invalid)
      if (firstInvalid) setFocus(firstInvalid)
      return
    }
    if (usernameStatus !== 'available') {
      if (usernameStatus === 'taken') {
        setError('username', { type: 'manual', message: 'That username is already taken. Try another.' })
      } else if (usernameStatus === 'unavailable') {
        setError('username', { type: 'manual', message: 'We could not verify this username. Check your connection and try again.' })
      }
      setFocus('username')
      return
    }
    goToStep(2)
  }

  const handleUsernameKeyDown = (event) => {
    if (event.key !== 'Enter' || event.nativeEvent?.isComposing) return

    event.preventDefault()
    handleProfileNext()
  }

  const hasSkill = (name) => skills.some((skill) => skill.toLowerCase() === name.toLowerCase())

  const addSkill = (raw) => {
    const name = raw.trim().replace(/\s+/g, ' ')
    if (!name) return false
    if (name.length > 40) {
      setSkillsError('Keep skill names under 40 characters.')
      return false
    }
    if (hasSkill(name)) {
      setSkillsError('')
      return false
    }
    if (skills.length >= MAX_SKILLS) {
      setSkillsError(`You can start with up to ${MAX_SKILLS} skills.`)
      return false
    }
    setSkills((current) => [...current, name])
    setSkillsError('')
    return true
  }

  const handleAddSkill = () => {
    addSkill(skillInput)
    setSkillInput('')
  }

  const handleSkillKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      handleAddSkill()
    }
  }

  const toggleSuggestion = (name) => {
    if (hasSkill(name)) {
      setSkills((current) => current.filter((skill) => skill.toLowerCase() !== name.toLowerCase()))
      setSkillsError('')
    } else {
      addSkill(name)
    }
  }

  const handleSignOut = async () => {
    setSignOutLoading(true)
    const { error } = await supabase.auth.signOut()
    if (error) {
      setSignOutLoading(false)
      toast.error('Could not sign out. Please try again.')
      return
    }
    clearDraft(user?.id)
    navigate('/login', { replace: true })
  }

  const onSubmit = async (formValues) => {
    if (!user || submitLock.current) return
    submitLock.current = true
    setFormError('')
    setSubmitting(true)
    try {
      // Save the profile first, but keep onboarding incomplete until skills are
      // safely persisted. This makes a retry after a partial failure safe.
      const referral = captureReferral(window.location.search) || readReferral()
      const referredBy = referral && referral !== formValues.username ? referral : null
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: user.id,
        username: formValues.username,
        display_name: formValues.display_name || null,
        goal: formValues.goal || null,
        is_public: formValues.is_public,
        timezone,
        referred_by: referredBy,
        onboarded: false,
      }, { onConflict: 'id' })

      if (profileError) {
        if (profileError.code === '23505') {
          setError('username', { type: 'manual', message: 'That username is already taken. Try another.' })
          goToStep(1)
          return
        }
        if (profileError.code === '23514') {
          setError('username', { type: 'manual', message: 'Username must be 3–24 lowercase letters, numbers, or underscores.' })
          goToStep(1)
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

      completed.current = true
      clearDraft(user.id)
      await refreshProfile()
      clearReferral()
      navigate('/today', { replace: true })
    } catch (error) {
      console.error('Onboarding failed:', error)
      const message = error?.message || 'Something went wrong. Please try again.'
      setFormError(message)
      toast.error('Could not finish setup', { description: message })
    } finally {
      submitLock.current = false
      setSubmitting(false)
    }
  }

  const handleStepSubmit = (event) => {
    if (step === 3) return handleSubmit(onSubmit)(event)
    event.preventDefault()
    if (step === 1) handleProfileNext()
    else if (step === 2) goToStep(3)
  }

  const renderStep = () => {
    if (step === 1) {
      return (
        <ProfileStep
          register={register}
          errors={errors}
          goal={goal}
          profileUrl={profileUrl}
          usernameStatus={usernameStatus}
          onUsernameKeyDown={handleUsernameKeyDown}
          goalSuggestions={GOAL_SUGGESTIONS}
          onGoalSuggestion={(suggestion) => setValue('goal', goal.trim() === suggestion ? '' : suggestion, { shouldDirty: true, shouldValidate: true })}
        />
      )
    }
    if (step === 2) {
      return (
        <SkillsStep
          skills={skills}
          skillInput={skillInput}
          skillError={skillsError}
          suggestions={SKILL_SUGGESTIONS}
          maxSkills={MAX_SKILLS}
          onSkillInputChange={(value) => { setSkillInput(value); if (skillsError) setSkillsError('') }}
          onSkillKeyDown={handleSkillKeyDown}
          onAddSkill={handleAddSkill}
          onRemoveSkill={(name) => setSkills((current) => current.filter((skill) => skill !== name))}
          onToggleSuggestion={toggleSuggestion}
        />
      )
    }
    return (
      <PrivacyStep
        isPublic={isPublic}
        onVisibilityChange={(value) => setValue('is_public', value, { shouldDirty: true })}
        displayName={displayName}
        username={username}
        goal={goal}
      />
    )
  }

  return (
    <OnboardingLayout onSignOut={handleSignOut} signOutLoading={signOutLoading}>
      <div className="w-full">
        <StepIndicator currentStep={step} />
        <form
          className="mt-8 w-full"
          onSubmit={handleStepSubmit}
          noValidate
          aria-label="Create your LevelGit profile"
        >
          <div key={step} ref={stepContentRef} data-onboarding-reveal className="onboarding-step-reveal min-w-0">
            {renderStep()}
          </div>

          {formError && (
            <div role="alert" className="mt-6 flex items-start gap-2 rounded-input border border-danger/40 bg-danger/10 px-4 py-3 text-sm leading-relaxed text-danger">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="mt-9 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {step > 1 ? (
              <Button type="button" variant="ghost" onClick={goBack} disabled={submitting} className="w-full sm:w-auto">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Button>
            ) : <span aria-hidden="true" />}

            {step === 1 && (
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Next step
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
            {step === 2 && (
              <div className="flex w-full flex-col-reverse gap-3 sm:w-auto sm:flex-row">
                {skills.length === 0 && (
                  <Button type="button" variant="ghost" onClick={() => goToStep(3)} className="w-full sm:w-auto">
                    Skip
                  </Button>
                )}
                <Button type="button" size="lg" onClick={() => goToStep(3)} className="w-full sm:w-auto">
                  Next step
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            )}
            {step === 3 && (
              <Button type="submit" size="lg" loading={submitting} disabled={submitting} className="w-full sm:w-auto">
                {submitting ? 'Saving' : 'Enter LevelGit'}
                {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </Button>
            )}
          </div>
          <p className="mt-6 text-center text-xs text-muted">
            Timezone · <span className="font-mono">{timezone}</span>
          </p>
          {submitting && (
            <p className="sr-only" role="status" aria-live="polite">
              Saving your profile and skills. Please wait.
            </p>
          )}
        </form>
      </div>
    </OnboardingLayout>
  )
}

export default Onboarding
