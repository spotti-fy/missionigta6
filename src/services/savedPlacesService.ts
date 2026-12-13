/** Luoghi salvati dell'account (per ora solo "Casa"), visibili solo al proprietario (RLS). */
import { requireSupabase } from './supabaseClient'

export interface SavedPlace {
  label: string
  placeName: string
  lat: number
  lng: number
}

export const HOME = 'Casa'

export async function getSavedPlace(label = HOME): Promise<SavedPlace | null> {
  const { data, error } = await requireSupabase().from('saved_places').select('label, place_name, lat, lng').eq('label', label).maybeSingle()
  if (error) throw error
  return data ? { label: data.label, placeName: data.place_name, lat: data.lat, lng: data.lng } : null
}

export async function saveSavedPlace(userId: string, p: SavedPlace): Promise<SavedPlace> {
  const { error } = await requireSupabase()
    .from('saved_places')
    .upsert({ owner_id: userId, label: p.label, place_name: p.placeName, lat: p.lat, lng: p.lng }, { onConflict: 'owner_id,label' })
  if (error) throw error
  return p
}
