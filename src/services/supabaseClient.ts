import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** true se .env.local contiene URL e anon key di Supabase */
export const isSupabaseConfigured = Boolean(url && anonKey)

/**
 * Client Supabase (solo anon key, mai service_role nel frontend).
 * flowType "implicit": il magic link funziona anche se aperto su un altro dispositivo/browser.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error('Supabase non configurato: aggiungi VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY in .env.local')
  return supabase
}
