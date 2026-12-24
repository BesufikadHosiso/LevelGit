import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { isValidHttpsUrl, moveStepIds, resolvePathStatus, validateStepFields } from './stepOrder'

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

export function normalizeSteps(steps) {
  return [...(steps ?? [])].sort(
    (a, b) => a.position - b.position || String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')),
  )
}

export function normalizePath(row) {
  if (!row) return null
  return { ...row, path_steps: normalizeSteps(row.path_steps) }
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
    mutationFn: async ({
      path,
      nextPosition = 0,
      title,
      notes = '',
      resource_url = '',
      resource_label = '',
    }) => {
      const stepValues = {
        title: title ?? '',
        notes: notes ?? '',
        resource_url: resource_url ?? '',
      }
      const errors = validateStepFields(stepValues)
      if (errors.title) throw new Error(errors.title)
      if (errors.notes) throw new Error(errors.notes)
      if (errors.resource_url) throw new Error(errors.resource_url)

      const pathId = path?.id
      const { data, error } = await supabase
        .from('path_steps')
        .insert({
          path_id: pathId,
          title: stepValues.title.trim(),
          notes: stepValues.notes.trim() || null,
          position: nextPosition,
          resource_url: stepValues.resource_url.trim() || null,
          resource_label: String(resource_label ?? '').trim() || null,
        })
        .select('*')
        .single()
      if (error) throw error

      const nextStatus = resolvePathStatus(path?.status ?? 'active', [
        ...(path?.path_steps ?? []),
        data,
      ])
      if (pathId && path && nextStatus !== path.status) {
        const { error: statusError } = await supabase
          .from('paths')
          .update({ status: nextStatus })
          .eq('id', pathId)
          .eq('user_id', userId)
        if (statusError) throw statusError
      }

      return { step: data, status: nextStatus }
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
        if (!isValidHttpsUrl(url)) throw new Error('Use a full https:// link for the resource.')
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

      const nextSteps = (path?.path_steps ?? []).map((step) =>
        step.id === stepId ? updated : step,
      )
      const nextStatus = resolvePathStatus(path?.status ?? 'active', nextSteps)
      if (path?.id && nextStatus !== path.status) {
        const { error: statusError } = await supabase
          .from('paths')
          .update({ status: nextStatus })
          .eq('id', path.id)
          .eq('user_id', userId)
        if (statusError) throw statusError
      }
      return { step: updated, status: nextStatus }
    },
    onMutate: async ({ path, stepId, done }) => {
      const detailKey = pathKeys.detail(userId, path?.id)
      await queryClient.cancelQueries({ queryKey: detailKey })
      const previous = queryClient.getQueryData(detailKey)
      if (previous) {
        const steps = (previous.path_steps ?? []).map((step) =>
          step.id === stepId
            ? { ...step, done, completed_at: done ? new Date().toISOString() : null }
            : step,
        )
        queryClient.setQueryData(detailKey, {
          ...previous,
          path_steps: steps,
          status: resolvePathStatus(previous.status, steps),
        })
      }
      return { previous, detailKey }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(context.detailKey, context.previous)
    },
    onSettled: () => invalidatePaths(queryClient, userId),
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
    mutationFn: async ({ stepId, path }) => {
      const { error } = await supabase.from('path_steps').delete().eq('id', stepId)
      if (error) throw error

      const remaining = (path?.path_steps ?? []).filter((step) => step.id !== stepId)
      const nextStatus = resolvePathStatus(path?.status ?? 'active', remaining)
      if (path?.id && path && nextStatus !== path.status) {
        const { error: statusError } = await supabase
          .from('paths')
          .update({ status: nextStatus })
          .eq('id', path.id)
          .eq('user_id', userId)
        if (statusError) throw statusError
      }
      return { stepId, status: nextStatus }
    },
    onSuccess: () => invalidatePaths(queryClient, userId),
  })
}

// Serializes rapid reorder requests per user so every move builds on the latest order.
const reorderQueues = new Map()

function serializeReorder(userId, task) {
  const previous = reorderQueues.get(userId) ?? Promise.resolve()
  const queued = previous.catch(() => {}).then(task)
  reorderQueues.set(userId, queued)
  const cleanup = () => {
    if (reorderQueues.get(userId) === queued) reorderQueues.delete(userId)
  }
  queued.then(cleanup, cleanup)
  return queued
}

/** One atomic RPC renumbers all step positions; optimistic update rolls back on error. */
export function useReorderPathSteps(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ pathId, operation }) =>
      serializeReorder(userId, async () => {
        const detailKey = pathKeys.detail(userId, pathId)
        const current = queryClient.getQueryData(detailKey)
        if (!current) throw new Error('Path is not loaded.')
        const currentSteps = normalizeSteps(current.path_steps)
        const orderedIds =
          operation.type === 'move'
            ? moveStepIds(currentSteps, operation.stepId, operation.toIndex)
            : operation.type === 'set'
              ? operation.orderedIds
              : null
        if (!orderedIds || orderedIds.length !== currentSteps.length) {
          throw new Error('Step order is out of date. Try again.')
        }

        const byId = new Map(currentSteps.map((step) => [step.id, step]))
        const optimisticSteps = orderedIds.map((id, index) => ({
          ...byId.get(id),
          position: index,
        }))
        queryClient.setQueryData(detailKey, { ...current, path_steps: optimisticSteps })

        try {
          const { data, error } = await supabase.rpc('reorder_path_steps', {
            p_path_id: pathId,
            p_ordered_ids: orderedIds,
          })
          if (error) throw error
          const steps = normalizeSteps(data)
          queryClient.setQueryData(detailKey, { ...current, path_steps: steps })
          queryClient.setQueryData(pathKeys.list(userId), (list) =>
            list?.map((path) =>
              path.id === pathId
                ? { ...path, path_steps: steps, updated_at: new Date().toISOString() }
                : path,
            ),
          )
          return steps
        } catch (error) {
          queryClient.setQueryData(detailKey, current)
          throw error
        }
      }),
    onSettled: () => invalidatePaths(queryClient, userId),
  })
}

/** Re-inserts the full step row (id, done, commit link, position) for Undo after delete. */
export function useRestoreStep(userId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (step) => {
      const { data, error } = await supabase
        .from('path_steps')
        .insert(step)
        .select('*')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (step) => {
      const detailKey = pathKeys.detail(userId, step.path_id)
      queryClient.setQueryData(detailKey, (path) => {
        if (!path) return path
        const steps = normalizeSteps([...(path.path_steps ?? []), step])
        return { ...path, path_steps: steps, status: resolvePathStatus(path.status, steps) }
      })
      invalidatePaths(queryClient, userId)
    },
  })
}
