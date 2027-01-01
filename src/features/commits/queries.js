import { useMemo } from 'react'
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { normalizeCommit } from '../../lib/commits'
import { addDaysToKey, zonedDateTimeToUtc } from '../../lib/dates'

export const COMMITS_PAGE_SIZE = 20

export const COMMIT_FIELDS = `
  id, user_id, short_hash, title, insight, built, evidence_url, evidence_label,
  duration_minutes, energy, committed_at, created_at, updated_at,
  commit_skills ( skill_id, skills ( id, name, slug, color_key ) )
`

export const commitKeys = {
  all: (userId) => ['commits', userId],
  list: (userId, filters) => ['commits', userId, 'list', filters],
  activity: (userId, todayKey) => ['commits', userId, 'activity', todayKey],
}

function sanitizeSearchTerm(value) {
  return String(value || '')
    .trim()
    .replace(/[(),"'\\%*]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function dateRangeStartIso(dateRange, timeZone, todayKey) {
  if (!dateRange || dateRange === 'all') return null
  if (dateRange === 'today') {
    return zonedDateTimeToUtc(todayKey, timeZone).toISOString()
  }
  const days = dateRange === '7d' ? 7 : 30
  return zonedDateTimeToUtc(addDaysToKey(todayKey, -(days - 1)), timeZone).toISOString()
}

export function useCommits({
  userId,
  search = '',
  skillId = '',
  dateRange = 'all',
  timeZone = 'UTC',
  todayKey,
  dayKey = '',
  pageSize = COMMITS_PAGE_SIZE,
  enabled = true,
}) {
  const term = sanitizeSearchTerm(search)

  return useInfiniteQuery({
    queryKey: commitKeys.list(userId, {
      search: term,
      skillId: skillId || '',
      dateRange: dateRange || 'all',
      dayKey: dayKey || '',
      todayKey,
    }),
    queryFn: async ({ pageParam = 0 }) => {
      const from = pageParam * pageSize
      const to = from + pageSize - 1
      let allowedIds = null

      if (skillId) {
        const { data: links, error: linkError } = await supabase
          .from('commit_skills')
          .select('commit_id')
          .eq('skill_id', skillId)
          .limit(1000)
        if (linkError) throw linkError
        allowedIds = Array.from(new Set((links ?? []).map((link) => link.commit_id)))
        if (allowedIds.length === 0) return []
      }

      let query = supabase
        .from('commits')
        .select(COMMIT_FIELDS)
        .eq('user_id', userId)
        .order('committed_at', { ascending: false })
        .order('created_at', { ascending: false })
        .range(from, to)

      if (allowedIds) query = query.in('id', allowedIds)
      if (term) {
        query = query.or(
          `title.ilike.%${term}%,insight.ilike.%${term}%,built.ilike.%${term}%`,
        )
      }

      const startIso = dateRangeStartIso(dateRange, timeZone, todayKey)
      if (startIso) query = query.gte('committed_at', startIso)
      if (dayKey) {
        query = query.gte('committed_at', zonedDateTimeToUtc(dayKey, timeZone).toISOString())
          .lt('committed_at', zonedDateTimeToUtc(addDaysToKey(dayKey, 1), timeZone).toISOString())
      }
      if (dateRange === 'today') {
        query = query.lt(
          'committed_at',
          zonedDateTimeToUtc(addDaysToKey(todayKey, 1), timeZone).toISOString(),
        )
      }

      const { data, error } = await query
      if (error) throw error
      return (data ?? []).map(normalizeCommit)
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === pageSize ? allPages.length : undefined,
    enabled: Boolean(userId) && enabled,
    placeholderData: keepPreviousData,
  })
}

function snapshotCommits(queryClient, userId) {
  return queryClient.getQueriesData({ queryKey: commitKeys.all(userId) })
}

function restoreCommits(queryClient, snapshots) {
  for (const [key, data] of snapshots) {
    queryClient.setQueryData(key, data)
  }
}

function insertIntoCommitData(old, commit) {
  if (!old) return old
  if (Array.isArray(old)) {
    const rest = old.filter((item) => item.id !== commit.id)
    return [commit, ...rest].sort(
      (a, b) => new Date(b.committed_at).getTime() - new Date(a.committed_at).getTime(),
    )
  }
  if (Array.isArray(old.pages)) {
    const exists = old.pages.some((page) => page.some((item) => item.id === commit.id))
    if (exists) return old
    return {
      ...old,
      pages: old.pages.map((page, index) => (index === 0 ? [commit, ...page] : page)),
    }
  }
  return old
}

function updateCommitData(old, commit) {
  if (!old) return old
  if (Array.isArray(old)) {
    return old.map((item) => (item.id === commit.id ? commit : item))
  }
  if (Array.isArray(old.pages)) {
    return {
      ...old,
      pages: old.pages.map((page) =>
        page.map((item) => (item.id === commit.id ? commit : item)),
      ),
    }
  }
  return old
}

function removeCommitData(old, commitId) {
  if (!old) return old
  if (Array.isArray(old)) return old.filter((item) => item.id !== commitId)
  if (Array.isArray(old.pages)) {
    return {
      ...old,
      pages: old.pages.map((page) => page.filter((item) => item.id !== commitId)),
    }
  }
  return old
}

function commitCacheUpdater(updater, payload) {
  return (old) => updater(old, payload)
}

function optimisticSkills(selectedSkills) {
  return (selectedSkills || []).map((skill) => ({
    skill_id: skill.id,
    skills: skill,
  }))
}

export function useCreateCommit(userId, { invalidateSkillLevels = true } = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ row, selectedSkills, focusSessionId = null }) => {
      const { data: created, error } = await supabase
        .from('commits')
        .insert({ ...row, user_id: userId })
        .select('*')
        .single()
      if (error) throw error

      if (selectedSkills.length > 0) {
        const { error: skillError } = await supabase.from('commit_skills').insert(
          selectedSkills.map((skill) => ({
            commit_id: created.id,
            skill_id: skill.id,
          })),
        )
        if (skillError) {
          await supabase.from('commits').delete().eq('id', created.id).eq('user_id', userId)
          throw skillError
        }
      }

      if (focusSessionId) {
        const { error: linkError } = await supabase
          .from('focus_sessions')
          .update({ commit_id: created.id })
          .eq('id', focusSessionId)
          .eq('user_id', userId)
        if (linkError) console.error('Could not link focus session to commit:', linkError)
      }

      return normalizeCommit({
        ...created,
        commit_skills: optimisticSkills(selectedSkills),
      })
    },
    onMutate: async ({ row, selectedSkills }) => {
      await queryClient.cancelQueries({ queryKey: commitKeys.all(userId) })
      const snapshots = snapshotCommits(queryClient, userId)
      const optimistic = {
        id: `optimistic-${crypto.randomUUID()}`,
        user_id: userId,
        short_hash: '',
        ...row,
        skills: selectedSkills,
        _optimistic: true,
      }
      queryClient.setQueriesData(
        { queryKey: commitKeys.all(userId) },
        commitCacheUpdater(insertIntoCommitData, optimistic),
      )
      return { snapshots }
    },
    onError: (_error, _variables, context) => {
      if (context?.snapshots) restoreCommits(queryClient, context.snapshots)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: commitKeys.all(userId) })
      queryClient.invalidateQueries({ queryKey: ['focus-sessions', userId] })
      if (invalidateSkillLevels) {
        queryClient.invalidateQueries({ queryKey: ['skill-levels', userId] })
      }
    },
  })
}

export function useCommitById(userId, commitId, { enabled = true } = {}) {
  return useQuery({
    queryKey: ['commits', userId, 'detail', commitId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('commits')
        .select(COMMIT_FIELDS)
        .eq('user_id', userId)
        .eq('id', commitId)
        .maybeSingle()
      if (error) throw error
      return data ? normalizeCommit(data) : null
    },
    enabled: Boolean(userId && commitId) && enabled,
    staleTime: 30 * 1000,
  })
}

export function useRecentCommits(userId, { limit = 50, enabled = true } = {}) {
  return useQuery({
    queryKey: ['commits', userId, 'recent', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('commits')
        .select('id, short_hash, title, committed_at')
        .eq('user_id', userId)
        .order('committed_at', { ascending: false })
        .limit(limit)
      if (error) throw error
      return data ?? []
    },
    enabled: Boolean(userId) && enabled,
    staleTime: 30 * 1000,
  })
}

/** Recent commits plus any older commit currently linked from a path step. */
export function useCommitOptions(userId, linkedIds = [], { enabled = true } = {}) {
  const recent = useRecentCommits(userId, { enabled })
  const missing = [...new Set(linkedIds.filter(Boolean))].filter(
    (id) => !recent.data?.some((commit) => commit.id === id),
  )
  const linked = useQuery({
    queryKey: ['commits', userId, 'by-id', missing.join(',')],
    queryFn: async () => {
      if (!missing.length) return []
      const { data, error } = await supabase
        .from('commits')
        .select('id, short_hash, title, committed_at')
        .eq('user_id', userId)
        .in('id', missing)
      if (error) throw error
      return data ?? []
    },
    enabled: Boolean(userId) && enabled && missing.length > 0,
    staleTime: 30 * 1000,
  })

  const options = useMemo(() => {
    const byId = new Map([
      ...(recent.data ?? []).map((commit) => [commit.id, commit]),
      ...(linked.data ?? []).map((commit) => [commit.id, commit]),
    ])
    return [...byId.values()].sort(
      (a, b) => (b.committed_at ?? '').localeCompare(a.committed_at ?? ''),
    )
  }, [recent.data, linked.data])

  return { commits: options, isLoading: recent.isLoading, error: recent.error || linked.error }
}

export function useUpdateCommit(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ commitId, row, selectedSkills }) => {
      const { data: updated, error } = await supabase
        .from('commits')
        .update(row)
        .eq('id', commitId)
        .eq('user_id', userId)
        .select('*')
        .single()
      if (error) throw error

      const { error: clearError } = await supabase
        .from('commit_skills')
        .delete()
        .eq('commit_id', commitId)
      if (clearError) throw clearError

      if (selectedSkills.length > 0) {
        const { error: skillError } = await supabase.from('commit_skills').insert(
          selectedSkills.map((skill) => ({
            commit_id: commitId,
            skill_id: skill.id,
          })),
        )
        if (skillError) throw skillError
      }

      return normalizeCommit({
        ...updated,
        commit_skills: optimisticSkills(selectedSkills),
      })
    },
    onMutate: async ({ existing, row, selectedSkills }) => {
      await queryClient.cancelQueries({ queryKey: commitKeys.all(userId) })
      const snapshots = snapshotCommits(queryClient, userId)
      const optimistic = {
        ...existing,
        ...row,
        skills: selectedSkills,
        _optimistic: true,
      }
      queryClient.setQueriesData(
        { queryKey: commitKeys.all(userId) },
        commitCacheUpdater(updateCommitData, optimistic),
      )
      return { snapshots }
    },
    onError: (_error, _variables, context) => {
      if (context?.snapshots) restoreCommits(queryClient, context.snapshots)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: commitKeys.all(userId) })
      queryClient.invalidateQueries({ queryKey: ['skill-levels', userId] })
    },
  })
}

export function useDeleteCommit(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (commitId) => {
      const { error } = await supabase
        .from('commits')
        .delete()
        .eq('id', commitId)
        .eq('user_id', userId)
      if (error) throw error
      return commitId
    },
    onMutate: async (commitId) => {
      await queryClient.cancelQueries({ queryKey: commitKeys.all(userId) })
      const snapshots = snapshotCommits(queryClient, userId)
      queryClient.setQueriesData(
        { queryKey: commitKeys.all(userId) },
        commitCacheUpdater(removeCommitData, commitId),
      )
      return { snapshots }
    },
    onError: (_error, _commitId, context) => {
      if (context?.snapshots) restoreCommits(queryClient, context.snapshots)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: commitKeys.all(userId) })
      queryClient.invalidateQueries({ queryKey: ['skill-levels', userId] })
    },
  })
}
