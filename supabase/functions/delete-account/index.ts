// Supabase Edge Function: delete-account
// Deploy: supabase functions deploy delete-account --project-ref ovkwkyhffkxdpygqrrmb
//
// Client-side code cannot delete an auth user. This function verifies the
// caller's JWT, removes their avatar objects, then deletes the auth user.
// Profile rows and dependent tables cascade from auth.users.

import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const authHeader = req.headers.get('Authorization') || ''
  if (!authHeader.startsWith('Bearer ')) return json({ error: 'Missing authorization' }, 401)
  const token = authHeader.slice('Bearer '.length)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) return json({ error: 'Server is not configured' }, 500)

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: userData, error: userError } = await admin.auth.getUser(token)
  if (userError || !userData?.user) return json({ error: 'Invalid session' }, 401)
  const userId = userData.user.id

  // Storage objects are not covered by Postgres foreign keys.
  const { data: objects, error: listError } = await admin.storage
    .from('avatars')
    .list(userId, { limit: 100 })
  if (listError) {
    console.error('Failed to list avatars:', listError)
    return json({ error: 'Could not remove stored avatars.' }, 500)
  }
  const paths = (objects ?? []).map((object) => `${userId}/${object.name}`)
  if (paths.length > 0) {
    const { error: removeError } = await admin.storage.from('avatars').remove(paths)
    if (removeError) {
      console.error('Failed to remove avatars:', removeError)
      return json({ error: 'Could not remove stored avatars.' }, 500)
    }
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(userId)
  if (deleteError) {
    console.error('Failed to delete user:', deleteError)
    return json({ error: 'Could not delete the account.' }, 500)
  }

  return json({ deleted: true })
})
