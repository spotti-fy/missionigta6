import { requireSupabase } from './supabaseClient'

export interface Profile {
  id: string
  nickname: string | null
}

export interface ProfileStats {
  heartsEarned: number
  completed: number
  failed: number
  heartsGiven: number
}

export const NICKNAME_MAX = 20

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await requireSupabase().from('profiles').select('id, nickname').eq('id', userId).maybeSingle()
  if (error) throw error
  return data
}

export async function saveNickname(userId: string, nickname: string): Promise<Profile> {
  const clean = nickname.trim().slice(0, NICKNAME_MAX)
  if (!clean) throw new Error('Il nickname non può essere vuoto')
  const { data, error } = await requireSupabase()
    .from('profiles')
    .upsert({ id: userId, nickname: clean })
    .select('id, nickname')
    .single()
  if (error) throw error
  return data
}

export async function fetchMyStats(): Promise<ProfileStats> {
  const { data, error } = await requireSupabase().rpc('get_my_stats')
  if (error) throw error
  const row = (Array.isArray(data) ? data[0] : data) ?? {}
  return {
    heartsEarned: row.hearts_earned ?? 0,
    completed: row.completed ?? 0,
    failed: row.failed ?? 0,
    heartsGiven: row.hearts_given ?? 0,
  }
}

export interface PublicProfile {
  id: string
  nickname: string
}

/** Cerca profili registrati per nickname (mai email), escludendo me stesso. */
export async function searchProfiles(query: string, excludeId?: string): Promise<PublicProfile[]> {
  const q = query.trim().replace(/[%_,()]/g, '')
  if (q.length < 1) return []
  let req = requireSupabase().from('profiles').select('id, nickname').ilike('nickname', `%${q}%`).not('nickname', 'is', null).order('nickname').limit(8)
  if (excludeId) req = req.neq('id', excludeId)
  const { data, error } = await req
  if (error) throw error
  return (data ?? []) as PublicProfile[]
}

/** Tutti i profili registrati con un nickname (per il menu PER), escluso il mio. */
export async function listProfiles(excludeId?: string): Promise<PublicProfile[]> {
  let req = requireSupabase().from('profiles').select('id, nickname').not('nickname', 'is', null).order('nickname').limit(200)
  if (excludeId) req = req.neq('id', excludeId)
  const { data, error } = await req
  if (error) throw error
  return (data ?? []) as PublicProfile[]
}

export interface LoginProfile {
  nickname: string
  email: string
}

/** Profili tra cui scegliere nella pagina di accesso (RPC login_profiles, migration 007). */
export async function listLoginProfiles(): Promise<LoginProfile[]> {
  const { data, error } = await requireSupabase().rpc('login_profiles')
  if (error) throw error
  return Array.isArray(data) ? (data as LoginProfile[]) : []
}
