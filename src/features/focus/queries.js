import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

export function useCreateFocusSession(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ started_at, ended_at, duration_minutes }) => {
      const { data, error } = await supabase
        .from('focus_sessions')
        .insert({
          user_id: userId,
          started_at,
          ended_at,
          duration_minutes,
        })
        .select('id, started_at, ended_at, duration_minutes, commit_id, created_at')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['focus-sessions', userId] })
      queryClient.invalidateQueries({ queryKey: ['commits', userId] })
    },
  })
}
