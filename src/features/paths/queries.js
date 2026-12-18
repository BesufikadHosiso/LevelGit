import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

export const PATH_FIELDS = `
  id, user_id, title, description, target_date, status, template_id, template_level, created_at, updated_at,
  path_steps (
    id, path_id, title, notes, position, done, completed_at, commit_id,
    resource_url, resource_label, created_at
  )
`

export const pathKeys = {
  all: (userId) => ['paths', userId],
  list: (userId) => ['paths', userId, 'list'],
  detail: (userId, pathId) => ['paths', userId, 'detail', pathId],
}

export function normalizePath(row) {
  if (!row) return null
  const steps = [...(row.path_steps ?? [])].sort(
    (a, b) => a.position - b.position || a.created_at?.localeCompare?.(b.created_at ?? '') || 0,
  )
  return { ...row, path_steps: steps }
}

function invalidatePaths(queryClient, userId) {
  queryClient.invalidateQueries({ queryKey: pathKeys.all(userId) })
}

async function fetchPath(userId, pathId) {
  const { data, error } = await supabase
    .from('paths')
    .select(PATH_FIELDS)
    .eq('id', pathId)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return normalizePath(data)
}

export function usePaths(userId, { enabled = true } = {}) {
  return useQuery({
    queryKey: pathKeys.list(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('paths')
        .select(PATH_FIELDS)
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
      if (error) throw error
      return (data ?? []).map(normalizePath)
    },
    enabled: Boolean(userId) && enabled,
  })
}

export function usePath(userId, pathId, { enabled = true } = {}) {
  return useQuery({
    queryKey: pathKeys.detail(userId, pathId),
    queryFn: () => fetchPath(userId, pathId),
    enabled: Boolean(userId) && Boolean(pathId) && enabled,
  })
}

export function useJoinOfficialPath(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (officialPath) => {
      const { data: existing, error: existingError } = await supabase
        .from('paths')
        .select('id')
        .eq('user_id', userId)
        .eq('template_id', officialPath.trackId)
        .eq('template_level', officialPath.level)
        .limit(1)
        .maybeSingle()
      if (existingError) throw existingError
      if (existing) {
        const full = await fetchPath(userId, existing.id)
        if (full?.status && full.status !== 'active') {
          const { error: reopenError } = await supabase
            .from('paths')
            .update({ status: 'active' })
            .eq('id', existing.id)
            .eq('user_id', userId)
          if (reopenError) throw reopenError
          return { ...full, status: 'active' }
        }
        if (full) return full
      }

      const { data: created, error } = await supabase
        .from('paths')
        .insert({
          user_id: userId,
          title: officialPath.title,
          description: officialPath.description,
          status: 'active',
          template_id: officialPath.trackId,
          template_level: officialPath.level,
        })
        .select('id')
        .single()
      if (error) throw error

      const stepRows = officialPath.steps.map((step, index) => ({
        path_id: created.id,
        title: step.title,
        notes: step.notes,
        position: step.position ?? index,
        resource_url: step.resource_url,
        resource_label: step.resource_label,
      }))

      if (stepRows.length > 0) {
        const { error: stepError } = await supabase.from('path_steps').insert(stepRows)
        if (stepError) {
          await supabase.from('paths').delete().eq('id', created.id).eq('user_id', userId)
          throw stepError
        }
      }

      return fetchPath(userId, created.id)
    },
    onSuccess: (path) => {
      if (path) {
        queryClient.setQueryData(pathKeys.detail(userId, path.id), path)
      }
      invalidatePaths(queryClient, userId)
    },
  })
}

export function useCreateCustomPath(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ title: rawTitle, description = '' }) => {
      const title = rawTitle.trim()
      const trimmedDescription = description.trim()
      if (!title) throw new Error('Give the path a title.')
      if (title.length > 120) throw new Error('Keep the title under 120 characters.')
      if (trimmedDescription.length > 1000) {
        throw new Error('Keep the description under 1,000 characters.')
      }

      const { data, error } = await supabase
        .from('paths')
        .insert({
          user_id: userId,
          title,
          description: trimmedDescription || null,
          status: 'active',
        })
        .select(PATH_FIELDS)
        .single()
      if (error) throw error
      return normalizePath(data)
    },
    onSuccess: (path) => {
      queryClient.setQueryData(pathKeys.detail(userId, path.id), path)
      invalidatePaths(queryClient, userId)
    },
  })
}

export function useUpdatePath(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ pathId, patch }) => {
      const next = {}
      if (patch.title !== undefined) {
        const title = patch.title.trim()
        if (!title) throw new Error('Give the path a title.')
        if (title.length > 120) throw new Error('Keep the title under 120 characters.')
        next.title = title
      }
      if (patch.description !== undefined) {
        const description = patch.description.trim()
        if (description.length > 1000) {
          throw new Error('Keep the description under 1,000 characters.')
        }
        next.description = description || null
      }
      if (patch.status !== undefined) next.status = patch.status

      const { error } = await supabase
        .from('paths')
        .update(next)
        .eq('id', pathId)
        .eq('user_id', userId)
      if (error) throw error
      return fetchPath(userId, pathId)
    },
    onSuccess: (path) => {
      if (path) {
        queryClient.setQueryData(pathKeys.detail(userId, path.id), path)
      }
      invalidatePaths(queryClient, userId)
    },
  })
}

export function useDeletePath(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (pathId) => {
      const { error } = await supabase
        .from('paths')
        .delete()
        .eq('id', pathId)
        .eq('user_id', userId)
      if (error) throw error
      return pathId
    },
    onSuccess: (pathId) => {
      queryClient.removeQueries({ queryKey: pathKeys.detail(userId, pathId) })
      invalidatePaths(queryClient, userId)
    },
  })
}

export function useAddStep(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ pathId, nextPosition = 0, title, notes = '', resource_url = '', resource_label = '' }) => {
      const trimmedTitle = title.trim()
      const trimmedNotes = notes.trim()
      const trimmedUrl = resource_url.trim()
      const trimmedLabel = resource_label.trim()
      if (!trimmedTitle) throw new Error('Give the step a title.')
      if (trimmedTitle.length > 160) throw new Error('Keep the step title under 160 characters.')
      if (trimmedNotes.length > 1000) throw new Error('Keep notes under 1,000 characters.')
      if (trimmedUrl) {
        try {
          const parsed = new URL(trimmedUrl)
          if (parsed.protocol !== 'https:' || !parsed.hostname.includes('.')) throw new Error('bad url')
        } catch {
          throw new Error('Use a full https:// link for the resource.')
        }
      }

      const { data, error } = await supabase
        .from('path_steps')
        .insert({
          path_id: pathId,
          title: trimmedTitle,
          notes: trimmedNotes || null,
          position: nextPosition,
          resource_url: trimmedUrl || null,
          resource_label: trimmedLabel || null,
        })
        .select('*')
        .single()
      if (error) throw error

      const { error: statusError } = await supabase
        .from('paths')
        .update({ status: 'active' })
        .eq('id', pathId)
        .eq('user_id', userId)
        .eq('status', 'completed')
      if (statusError) console.error('Could not reopen completed path:', statusError)

      return data
    },
    onSuccess: () => invalidatePaths(queryClient, userId),
  })
}

export function useUpdateStep(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ stepId, patch }) => {
      const next = {}
      if (patch.title !== undefined) {
        const title = patch.title.trim()
        if (!title) throw new Error('Give the step a title.')
        if (title.length > 160) throw new Error('Keep the step title under 160 characters.')
        next.title = title
      }
      if (patch.notes !== undefined) {
        const notes = patch.notes.trim()
        if (notes.length > 1000) throw new Error('Keep notes under 1,000 characters.')
        next.notes = notes || null
      }
      if (patch.resource_url !== undefined) {
        const url = patch.resource_url.trim()
        if (url) {
          try {
            const parsed = new URL(url)
            if (parsed.protocol !== 'https:' || !parsed.hostname.includes('.')) throw new Error('bad')
          } catch {
            throw new Error('Use a full https:// link for the resource.')
          }
        }
        next.resource_url = url || null
      }
      if (patch.resource_label !== undefined) {
        const label = patch.resource_label.trim()
        next.resource_label = label || null
      }

      const { data, error } = await supabase
        .from('path_steps')
        .update(next)
        .eq('id', stepId)
        .select('*')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => invalidatePaths(queryClient, userId),
  })
}

export function useSetStepDone(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ path, stepId, done }) => {
      const { data: updated, error } = await supabase
        .from('path_steps')
        .update({
          done,
          completed_at: done ? new Date().toISOString() : null,
        })
        .eq('id', stepId)
        .select('*')
        .single()
      if (error) throw error

      const hasSteps = (path?.path_steps?.length ?? 0) > 0
      const allDone =
        hasSteps && path.path_steps.every((step) => (step.id === stepId ? done : step.done))
      const nextStatus = !hasSteps
        ? path?.status === 'completed'
          ? 'active'
          : path?.status
        : allDone
          ? 'completed'
          : path?.status === 'completed'
            ? 'active'
            : path?.status
      if (path?.id && nextStatus && nextStatus !== path.status) {
        const { error: statusError } = await supabase
          .from('paths')
          .update({ status: nextStatus })
          .eq('id', path.id)
          .eq('user_id', userId)
        if (statusError) console.error('Could not update path status:', statusError)
      }
      return updated
    },
    onSuccess: () => invalidatePaths(queryClient, userId),
  })
}

export function useLinkStepCommit(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ stepId, commitId }) => {
      const { data, error } = await supabase
        .from('path_steps')
        .update({ commit_id: commitId || null })
        .eq('id', stepId)
        .select('*')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => invalidatePaths(queryClient, userId),
  })
}

export function useDeleteStep(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ stepId }) => {
      const { error } = await supabase.from('path_steps').delete().eq('id', stepId)
      if (error) throw error
      return stepId
    },
    onSuccess: () => invalidatePaths(queryClient, userId),
  })
}

export function useReorderSteps(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ first, second }) => {
      if (!first || !second || first.id === second.id) return
      if (first.position === second.position) return
      const [a, b] = await Promise.all([
        supabase
          .from('path_steps')
          .update({ position: second.position })
          .eq('id', first.id)
          .select('id')
          .single(),
        supabase
          .from('path_steps')
          .update({ position: first.position })
          .eq('id', second.id)
          .select('id')
          .single(),
      ])
      if (a.error) throw a.error
      if (b.error) throw b.error
    },
    onSuccess: () => invalidatePaths(queryClient, userId),
  })
}
