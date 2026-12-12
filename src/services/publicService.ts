/** Missioni pubbliche (tab Globale, §7): solo via RPC, coordinate arrotondate ~100 m, solo nickname. */
import type { CategoryId, Mission, MissionStatus, Reward } from '../types/mission'
import { requireSupabase } from './supabaseClient'

export interface PublicMission extends Mission {
  reportedByMe: boolean
}

interface Row {
  id: string
  title: string
  category: CategoryId
  reward: Reward
  note: string | null
  place_name: string
  lat: number
  lng: number
  for_label: string
  sender_name: string
  status: MissionStatus
  created_at: string
  reported_by_me: boolean
}

export async function listPublicMissions(): Promise<PublicMission[]> {
  const { data, error } = await requireSupabase().rpc('list_public_missions', { p_limit: 300 })
  if (error) throw error
  return ((data ?? []) as Row[]).map((r) => ({
    id: r.id,
    slug: '',
    title: r.title,
    category: r.category,
    reward: r.reward,
    note: r.note,
    placeName: r.place_name,
    lat: r.lat,
    lng: r.lng,
    forLabel: r.for_label,
    senderName: r.sender_name,
    status: r.status,
    visibility: 'public',
    createdAt: r.created_at,
    reportedByMe: r.reported_by_me,
  }))
}

export async function countPublicMissions(): Promise<number> {
  const { data, error } = await requireSupabase().rpc('count_public_missions')
  if (error) throw error
  return (data as number) ?? 0
}

export async function reportMission(id: string, reason: string): Promise<void> {
  const { error } = await requireSupabase().rpc('report_mission', { p_mission_id: id, p_reason: reason })
  if (error) throw new Error(error.message)
}
