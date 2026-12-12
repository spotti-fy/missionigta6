/** Passa lo scatto della Fotocamera alla pagina missione come foto prova (solo in memoria). */
let pending: { slug: string; file: File } | null = null

export function setPendingProof(slug: string, file: File) {
  pending = { slug, file }
}

export function takePendingProof(slug: string): File | null {
  if (!pending || pending.slug !== slug) return null
  const f = pending.file
  pending = null
  return f
}
