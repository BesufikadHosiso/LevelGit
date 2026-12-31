import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { slugifySkill } from '../../lib/skills'
import { xpForLevelStart } from '../../lib/levels'
import { COMMIT_FIELDS } from '../commits/queries'
import { normalizeCommit } from '../../lib/commits'

export const skillsKey = (userId) => ['skills', userId]
export const skillLevelsKey = (userId) => ['skill-levels', userId]

const SKILL_FIELDS = 'id, user_id, name, slug, color_key, baseline_xp, created_at'

function invalidateSkillData(queryClient, userId, { commits = false } = {}) {
  queryClient.invalidateQueries({ queryKey: skillsKey(userId) })
  queryClient.invalidateQueries({ queryKey: skillLevelsKey(userId) })
  if (commits) {
    queryClient.invalidateQueries({ queryKey: ['commits', userId] })
  }
}

export function useSkills(userId, { enabled = true } = {}) {
  return useQuery({
    queryKey: skillsKey(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('skills')
        .select(SKILL_FIELDS)
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
      if (error) throw error
      return data ?? []
    },
    enabled: Boolean(userId) && enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export function useSkillLevels(userId, { enabled = true } = {}) {
  return useQuery({
    queryKey: skillLevelsKey(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('skill_levels')
        .select(
          'skill_id, user_id, name, slug, color_key, commit_count, total_minutes, xp, last_committed_at, level',
        )
        .eq('user_id', userId)
        .order('xp', { ascending: false })
      if (error) throw error
      return data ?? []
    },
    enabled: Boolean(userId) && enabled,
  })
}

/** All commits with their skills, used to show recent commits per skill card. */
export function useCommitsWithSkills(userId, { enabled = true, limit = 500 } = {}) {
  return useQuery({
    queryKey: ['commits', userId, 'all-commits', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('commits')
        .select(COMMIT_FIELDS)
        .eq('user_id', userId)
        .order('committed_at', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit)
      if (error) throw error
      return (data ?? []).map(normalizeCommit)
    },
    enabled: Boolean(userId) && enabled,
  })
}

export function useCreateSkill(userId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ name, startLevel = 1 }) => {
      const trimmedName = String(name || '').trim()
      const baselineXp = xpForLevelStart(startLevel)
      const payload = {
        user_id: userId,
        name: trimmedName,
        slug: slugifySkill(trimmedName),
        baseline_xp: baselineXp,
      }
      let { data, error } = await supabase
        .from('skills')
        .insert(payload)
        .select(SKILL_FIELDS)
        .single()

      // Backward-compatible fallback if baseline_xp migration hasn't been applied yet.
      if (error && /baseline_xp/.test(error.message || '')) {
        const retry = await supabase
          .from('skills')
          .insert({ user_id: userId, name: trimmedName, slug: slugifySkill(trimmedName) })
          .select('id, user_id, name, slug, color_key, created_at')
          .single()
        data = retry.data ? { ...retry.data, baseline_xp: 0 } : retry.data
        error = retry.error
      }

      if (error) throw error
      return data
    },
    onSuccess: () => invalidateSkillData(queryClient, userId),
  })
}

export function useRenameSkill(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ skillId, name: rawName }) => {
      const name = rawName.trim().replace(/\s+/g, ' ')
      if (!name) throw new Error('Give the skill a name.')
      if (name.length > 40) throw new Error('Keep skill names under 40 characters.')

      const { data, error } = await supabase
        .from('skills')
        .update({ name, slug: slugifySkill(name) })
        .eq('id', skillId)
        .eq('user_id', userId)
        .select(SKILL_FIELDS)
        .single()
      if (error) {
        if (error.code === '23505') {
          throw new Error('You already have a skill with that name.')
        }
        throw error
      }
      return data
    },
    onSuccess: (skill) => {
      queryClient.setQueryData(skillsKey(userId), (current = []) =>
        current.map((item) => (item.id === skill.id ? skill : item)),
      )
      invalidateSkillData(queryClient, userId, { commits: true })
    },
  })
}

export function useDeleteSkill(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (skillId) => {
      const { error } = await supabase
        .from('skills')
        .delete()
        .eq('id', skillId)
        .eq('user_id', userId)
      if (error) throw error
      return skillId
    },
    onSuccess: (skillId) => {
      queryClient.setQueryData(skillsKey(userId), (current = []) =>
        current.filter((item) => item.id !== skillId),
      )
      invalidateSkillData(queryClient, userId, { commits: true })
    },
  })
}
