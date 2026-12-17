import { createClient } from '@supabase/supabase-js'

// The project URL and publishable (anon) key are client-safe by design — access
// is enforced by Row Level Security. Env vars override these defaults.
const FALLBACK_SUPABASE_URL = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'
const FALLBACK_SUPABASE_KEY = 'sb_publishable_ORBwQee-1uZawHoIyxp9GA_MQ33R2bj'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

export const APP_URL = (
  import.meta.env.VITE_APP_URL || (typeof window !== 'undefined' ? window.location.origin : '')
).replace(/\/$/, '')
