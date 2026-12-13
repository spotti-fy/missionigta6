/** CRUD missioni su Supabase (§4, §10). */
import type { CategoryId, Mission, MissionStatus, Reward, Visibility } from '../types/mission'
import { requireSupabase } from './supabaseClient'

export const TITLE_MAX = 40
export const NOTE_MAX = 160
export const FOR_MAX = 20

export interface MissionInput {
  title: string
  forLabel: string
  senderName: string | null
  placeName: string
  lat: number
  lng: number
  category: CategoryId
  reward: Reward
  note: string | null
  visibility: Visibility
  /** Profilo registrato scelto nel campo PER (null = testo libero) */
  assigneeId: string | null
}

interface MissionRow {
  id: string
  slug: string
  creator_id: string
  title: string
  for_label: string
  sender_name: string | null
  place_name: string
  lat: number
  lng: number
  category: CategoryId
  reward: Reward
  note: string | null
  visibility: Visibility
  status: MissionStatus
  created_at: string
  assignee_id?: string | null
  creator?: { nickname: string | null } | null
  assignee?: { nickname: string | null } | null
}

const SELECT = 'id, slug, creator_id, title, for_label, sender_name, place_name, lat, lng, category, reward, note, visibility, status, created_at, assignee_id, creator:profiles!missions_creator_id_fkey(nickname), assignee:profiles!missions_assignee_id_fkey(nickname)'

export function rowToMission(r: MissionRow): Mission {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.category,
    reward: r.reward,
    note: r.note,
    placeName: r.place_name,
    lat: r.lat,
    lng: r.lng,
    forLabel: r.for_label,
    senderName: r.sender_name || r.creator?.nickname || 'Qualcuno',
    status: r.status,
    visibility: r.visibility,
    createdAt: r.created_at,
    assigneeId: r.assignee_id ?? null,
    assigneeNickname: r.assignee?.nickname ?? null,
  }
}

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789'
/** Slug casuale di 8 caratteri (minuscole e cifre, senza caratteri ambigui). */
export function randomSlug(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
}

function toRow(input: MissionInput) {
  return {
    title: input.title.trim().slice(0, TITLE_MAX),
    for_label: input.forLabel.trim().slice(0, FOR_MAX) || 'Lui',
    sender_name: input.senderName?.trim().slice(0, 20) || null,
    place_name: input.placeName.slice(0, 200),
    lat: input.lat,
    lng: input.lng,
    category: input.category,
    reward: input.reward,
    note: input.note?.trim().slice(0, NOTE_MAX) || null,
    visibility: input.visibility,
    assignee_id: input.assigneeId,
  }
}

export async function createMission(input: MissionInput): Promise<Mission> {
  const sb = requireSupabase()
  const { data: auth } = await sb.auth.getUser()
  if (!auth.user) throw new Error('Devi accedere per creare una missione')
  // riprova se lo slug esiste già (molto improbabile)
  for (let attempt = 0; attempt < 4; attempt++) {
    const { data, error } = await sb
      .from('missions')
      .insert({ ...toRow(input), slug: randomSlug(), creator_id: auth.user.id })
      .select(SELECT)
      .single()
    if (!error) return rowToMission(data as unknown as MissionRow)
    if (error.code !== '23505') throw error
  }
  throw new Error('Impossibile generare il link, riprova')
}

export async function updateMission(id: string, input: MissionInput): Promise<Mission> {
  const { data, error } = await requireSupabase().from('missions').update(toRow(input)).eq('id', id).in('status', ['open', 'accepted']).select(SELECT).maybeSingle()
  if (error) throw error
  if (!data) throw new Error('La missione non è più modificabile')
  return rowToMission(data as unknown as MissionRow)
}

export async function deleteMission(id: string): Promise<void> {
  const { error } = await requireSupabase().from('missions').delete().eq('id', id)
  if (error) throw error
}

/** Missioni create da me, più recenti prima. */
export async function listMyMissions(userId: string): Promise<Mission[]> {
  const { data, error } = await requireSupabase()
    .from('missions')
    .select(SELECT)
    .eq('creator_id', userId)
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw error
  return (data as unknown as MissionRow[]).map(rowToMission)
}

export interface SharedMission {
  mission: Mission
  hasAssignee: boolean
  isCreator: boolean
  isAssignee: boolean
}

/** Missione da link condiviso (RPC, funziona senza login): solo i campi della card + chi sono io. */
export async function getMissionBySlug(slug: string): Promise<SharedMission | null> {
  const { data, error } = await requireSupabase().rpc('get_mission_by_slug', { p_slug: slug })
  if (error) throw error
  type Row = Omit<MissionRow, 'creator_id' | 'creator'> & {
    sender_name: string
    has_assignee: boolean
    is_creator: boolean
    is_assignee: boolean
    assignee_nickname: string | null
  }
  const r = (Array.isArray(data) ? data[0] : data) as Row | undefined
  if (!r) return null
  const mission = rowToMission({ ...r, creator_id: '', assignee: { nickname: r.assignee_nickname } })
  return { mission, hasAssignee: r.has_assignee, isCreator: r.is_creator, isAssignee: r.is_assignee }
}

function rpcMessage(e: { message?: string }): Error {
  return new Error(e.message || 'Operazione non riuscita')
}

export async function acceptMission(slug: string): Promise<void> {
  const { error } = await requireSupabase().rpc('accept_mission', { p_slug: slug })
  if (error) throw rpcMessage(error)
}

export async function finishMission(slug: string, status: 'completed' | 'failed', proofPath?: string | null): Promise<void> {
  const { error } = await requireSupabase().rpc('finish_mission', { p_slug: slug, p_status: status, p_proof_path: proofPath ?? null })
  if (error) throw rpcMessage(error)
}

/** Percorso della foto prova (visibile solo a creatore e destinatario grazie alle RLS). */
export async function getProofPath(missionId: string): Promise<string | null> {
  const { data, error } = await requireSupabase().from('missions').select('proof_photo_path').eq('id', missionId).maybeSingle()
  if (error) return null
  return (data?.proof_photo_path as string | null) ?? null
}

/** Missioni assegnate al mio account (scelto nel campo PER o accettate da me). */
export async function listAssignedToMe(userId: string): Promise<Mission[]> {
  const { data, error } = await requireSupabase()
    .from('missions')
    .select(SELECT)
    .eq('assignee_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return (data as unknown as MissionRow[]).map(rowToMission)
}

export interface MissionChange {
  id: string
  slug: string
  title: string
  status: MissionStatus
  assigneeId: string | null
}

/**
 * Realtime: notifica i cambi delle missioni che soddisfano il filtro (es. creator_id=eq.<id>).
 * Ritorna la funzione per disiscriversi.
 */
export function subscribeMissionChanges(
  channelName: string,
  filter: string,
  onChange: (c: MissionChange, event: 'INSERT' | 'UPDATE') => void,
  events: 'UPDATE' | '*' = 'UPDATE',
): () => void {
  const sb = requireSupabase()
  const channel = sb
    .channel(channelName)
    .on('postgres_changes', { event: events, schema: 'public', table: 'missions', filter }, (payload) => {
      if (payload.eventType === 'DELETE') return
      const r = payload.new as { id: string; slug: string; title: string; status: MissionStatus; assignee_id: string | null }
      onChange({ id: r.id, slug: r.slug, title: r.title, status: r.status, assigneeId: r.assignee_id }, payload.eventType)
    })
    .subscribe()
  return () => {
    sb.removeChannel(channel)
  }
}
