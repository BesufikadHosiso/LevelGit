import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { slugifySkill } from '../../lib/skills'

export const skillsKey = (userId) => ['skills', userId]

export function useSkills(userId, { enabled = true } = {}) {
  return useQuery({
    queryKey: skillsKey(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('skills')
        .select('id, user_id, name, slug, color_key, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
      if (error) throw error
      return data ?? []
    },
    enabled: Boolean(userId) && enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateSkill(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (rawName) => {
      const name = rawName.trim().replace(/\s+/g, ' ')
      if (!name) throw new Error('Give the skill a name.')
      if (name.length > 40) throw new Error('Keep skill names under 40 characters.')

      const { data: existing, error: existingError } = await supabase
        .from('skills')
        .select('id, user_id, name, slug, color_key, created_at')
        .eq('user_id', userId)
        .ilike('name', name)
        .maybeSingle()
      if (existingError) throw existingError
      if (existing) return existing

      const { data, error } = await supabase
        .from('skills')
        .insert({
          user_id: userId,
          name,
          slug: slugifySkill(name),
          color_key: 'indigo',
        })
        .select('id, user_id, name, slug, color_key, created_at')
        .single()

      if (error) {
        if (error.code === '23505') {
          const { data: duplicate, error: duplicateError } = await supabase
            .from('skills')
            .select('id, user_id, name, slug, color_key, created_at')
            .eq('user_id', userId)
            .ilike('name', name)
            .maybeSingle()
          if (duplicateError) throw duplicateError
          if (duplicate) return duplicate
        }
        throw error
      }
      return data
    },
    onSuccess: (skill) => {
      queryClient.setQueryData(skillsKey(userId), (current = []) => {
        if (current.some((item) => item.id === skill.id)) return current
        return [...current, skill]
      })
      queryClient.invalidateQueries({ queryKey: skillsKey(userId) })
    },
  })
}
