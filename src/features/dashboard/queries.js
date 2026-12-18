import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { normalizeCommit } from '../../lib/commits'
import { addDaysToKey, zonedDateTimeToUtc } from '../../lib/dates'
import { COMMIT_FIELDS } from '../commits/queries'

const ACTIVITY_DAYS = 365

export function useActivityCommits({ userId, timeZone, todayKey, enabled = true }) {
  return useQuery({
    queryKey: ['commits', userId, 'activity', todayKey],
    queryFn: async () => {
      const startIso = zonedDateTimeToUtc(
        addDaysToKey(todayKey, -ACTIVITY_DAYS),
        timeZone,
      ).toISOString()
      const { data, error } = await supabase
        .from('commits')
        .select(COMMIT_FIELDS)
        .eq('user_id', userId)
        .gte('committed_at', startIso)
        .order('committed_at', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(1000)
      if (error) throw error
      return (data ?? []).map(normalizeCommit)
    },
    enabled: Boolean(userId) && enabled,
  })
}

export function useFocusSessions({ userId, timeZone, todayKey, enabled = true }) {
  return useQuery({
    queryKey: ['focus-sessions', userId, todayKey],
    queryFn: async () => {
      const startIso = zonedDateTimeToUtc(
        addDaysToKey(todayKey, -ACTIVITY_DAYS),
        timeZone,
      ).toISOString()
      const { data, error } = await supabase
        .from('focus_sessions')
        .select('id, started_at, ended_at, duration_minutes, commit_id')
        .eq('user_id', userId)
        .gte('started_at', startIso)
        .order('started_at', { ascending: false })
        .limit(1000)
      if (error) throw error
      return data ?? []
    },
    enabled: Boolean(userId) && enabled,
  })
}

export function useGithubActivity({ userId, todayKey, enabled = true }) {
  return useQuery({
    queryKey: ['github-activity', userId, todayKey],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('github_daily_activity')
        .select('date, contribution_count')
        .eq('user_id', userId)
        .gte('date', addDaysToKey(todayKey, -ACTIVITY_DAYS))
        .order('date', { ascending: true })
        .limit(1000)
      if (error) throw error
      return data ?? []
    },
    enabled: Boolean(userId) && enabled,
  })
}

export function useActivePath({ userId, enabled = true }) {
  return useQuery({
    queryKey: ['paths', userId, 'active'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('paths')
        .select(
          'id, title, description, target_date, status, template_id, template_level, updated_at, path_steps(id, title, notes, position, done, completed_at, commit_id, resource_url, resource_label)',
        )
        .eq('user_id', userId)
        .eq('status', 'active')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (error) throw error
      if (!data) return null
      return {
        ...data,
        path_steps: [...(data.path_steps ?? [])].sort((a, b) => a.position - b.position),
      }
    },
    enabled: Boolean(userId) && enabled,
  })
}
