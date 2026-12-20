import { useMutation } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

const EDITABLE_FIELDS = `
  id, username, display_name, avatar_url, bio, goal,
  github_username, is_public, timezone, referred_by
`

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const ALLOWED_AVATAR_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])

function avatarPathFromUrl(url, userId) {
  try {
    const marker = `/storage/v1/object/public/avatars/`
    const path = decodeURIComponent(new URL(url).pathname).split(marker)[1]
    return path?.startsWith(`${userId}/`) ? path : null
  } catch {
    return null
  }
}

export function useUpdateProfile(userId) {
  return useMutation({
    mutationFn: async (values) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(values)
        .eq('id', userId)
        .select(EDITABLE_FIELDS)
        .single()
      if (error) throw error
      return data
    },
  })
}

export function useUploadAvatar(userId) {
  return useMutation({
    mutationFn: async ({ file, previousUrl }) => {
      if (!file) throw new Error('Choose an image first.')
      if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
        throw new Error('Use a PNG, JPEG, WebP, or GIF image.')
      }
      if (file.size > MAX_AVATAR_BYTES) throw new Error('Keep the image under 2 MB.')

      const extension = file.type.split('/')[1].replace('jpeg', 'jpg')
      const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`
      const path = `${userId}/${name}`
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { contentType: file.type, upsert: true })
      if (uploadError) throw uploadError

      const { data: publicData } = supabase.storage.from('avatars').getPublicUrl(path)
      const oldPath = previousUrl ? avatarPathFromUrl(previousUrl, userId) : null
      if (oldPath && oldPath !== path) {
        await supabase.storage.from('avatars').remove([oldPath])
      }
      return publicData.publicUrl
    },
  })
}

export function useSyncGithub() {
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('sync-github', { body: {} })
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      return data
    },
  })
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('delete-account', { body: {} })
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      return data
    },
  })
}
