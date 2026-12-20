import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

export const publicKeys = {
  profile: (username) => ['public-profile', String(username || '').toLowerCase()],
}

const PUBLIC_PROFILE_FIELDS = `
  id, username, display_name, avatar_url, bio, goal, github_username,
  is_public, timezone, momentum_started_on, created_at
`

/** Reads only profiles explicitly marked public. RLS is the real gate. */
export function usePublicProfile(username, { enabled = true } = {}) {
  const normalized = String(username || '').trim().toLowerCase()

  return useQuery({
    queryKey: publicKeys.profile(normalized),
    queryFn: async () => {
      if (!normalized) return null
      const { data, error } = await supabase
        .from('profiles')
        .select(PUBLIC_PROFILE_FIELDS)
        .eq('username', normalized)
        .eq('is_public', true)
        .maybeSingle()
      if (error) throw error
      return data ?? null
    },
    enabled: enabled && Boolean(normalized),
    staleTime: 60 * 1000,
  })
}
