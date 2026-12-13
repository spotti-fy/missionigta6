/**
 * Riduce una foto prima del caricamento (lato lungo max 1600 px, JPEG):
 * le foto dei telefoni pesano spesso più del limite di 10 MB del bucket.
 */
const MAX_SIDE = 1600
const MAX_BYTES = 10 * 1024 * 1024
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']

export async function compressImage(file: Blob): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file)
    const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height))
    const w = Math.round(bmp.width * k)
    const h = Math.round(bmp.height * k)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas')
    ctx.drawImage(bmp, 0, 0, w, h)
    bmp.close?.()
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
    if (out) return out
  } catch {
    /* formato non decodificabile qui (es. HEIC su Chrome): si prova con l'originale */
  }
  if (ALLOWED.includes(file.type) && file.size <= MAX_BYTES) return file
  throw new Error('Formato o dimensione della foto non supportati: prova con un JPG o uno screenshot')
}
