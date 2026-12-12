/** Foto prova delle missioni nel bucket privato "proofs" (§10). Percorso: {missionId}/{file}. */
import { requireSupabase } from './supabaseClient'

const BUCKET = 'proofs'

export async function uploadProof(missionId: string, file: Blob): Promise<string> {
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${missionId}/${Date.now()}.${ext}`
  const { error } = await requireSupabase().storage.from(BUCKET).upload(path, file, {
    contentType: file.type || 'image/jpeg',
    upsert: false,
  })
  if (error) throw error
  return path
}

/** URL firmato temporaneo (solo creatore e assegnatario possono ottenerlo, per via delle policy). */
export async function getProofUrl(path: string, expiresInSeconds = 3600): Promise<string> {
  const { data, error } = await requireSupabase().storage.from(BUCKET).createSignedUrl(path, expiresInSeconds)
  if (error) throw error
  return data.signedUrl
}
