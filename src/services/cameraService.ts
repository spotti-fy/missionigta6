/**
 * Fotocamera (§8): accesso con getUserMedia e composizione dello scatto su canvas.
 * Tutto avviene nel browser: nessuna foto viene caricata da qui.
 */
import type { Mission } from '../types/mission'
import { drawBanner, drawMissionCard, ensureFonts } from '../lib/drawCard'

export type Facing = 'user' | 'environment'
export type CameraMode = 'passed' | 'wasted' | 'custom'

export class CameraError extends Error {
  kind: 'denied' | 'unavailable'
  constructor(kind: 'denied' | 'unavailable') {
    super(kind)
    this.kind = kind
  }
}

export async function startCamera(facing: Facing): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('unavailable')
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false,
    })
  } catch (e) {
    const name = (e as DOMException)?.name
    if (name === 'NotAllowedError' || name === 'SecurityError') throw new CameraError('denied')
    throw new CameraError('unavailable')
  }
}

export function stopStream(stream: MediaStream | null | undefined) {
  stream?.getTracks().forEach((t) => t.stop())
}

export interface CaptureInput {
  /** Video live o immagine scelta dal dispositivo */
  source: HTMLVideoElement | HTMLImageElement
  /** Dimensioni a schermo dell'area foto (px CSS) */
  stage: { width: number; height: number }
  /** Posizione e larghezza della card a schermo, relative all'area foto */
  card: { x: number; y: number; width: number }
  mission: Mission
  mode: CameraMode
  tag?: string
  statusText?: string
  /** Specchia il fotogramma (fotocamera frontale, come nell'anteprima) */
  mirror: boolean
}

const MAX_SIDE = 1920

function sourceSize(s: HTMLVideoElement | HTMLImageElement) {
  return s instanceof HTMLVideoElement ? { w: s.videoWidth, h: s.videoHeight } : { w: s.naturalWidth, h: s.naturalHeight }
}

function grayscale(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // a mano (ctx.filter non c'è su tutti i Safari)
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const y = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) * 0.8
    d[i] = d[i + 1] = d[i + 2] = y
  }
  ctx.putImageData(img, 0, 0)
}

/** Compone fotogramma + card (+ banner) come si vede a schermo e restituisce un PNG. */
export async function captureComposite(input: CaptureInput): Promise<Blob> {
  await ensureFonts()
  const { source, stage, card, mission, mode, mirror } = input
  const src = sourceSize(source)
  if (!src.w || !src.h || !stage.width || !stage.height) throw new Error('Fotogramma non pronto')

  // risoluzione: quella del sorgente ritagliato alle proporzioni dell'area foto, max 1920 px
  const stageRatio = stage.width / stage.height
  let cropW = src.w
  let cropH = src.w / stageRatio
  if (cropH > src.h) {
    cropH = src.h
    cropW = src.h * stageRatio
  }
  const scaleOut = Math.min(1, MAX_SIDE / Math.max(cropW, cropH))
  let W = Math.round(cropW * scaleOut)
  let H = Math.round(cropH * scaleOut)
  // mai più piccolo dell'area a schermo (la card resta nitida)
  const up = Math.max(1, stage.width / W)
  W = Math.round(W * up)
  H = Math.round(H * up)

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas non disponibile')

  // fotogramma con effetto "object-cover" centrato
  const sx = (src.w - cropW) / 2
  const sy = (src.h - cropH) / 2
  ctx.save()
  if (mirror) {
    ctx.translate(W, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(source, sx, sy, cropW, cropH, 0, 0, W, H)
  ctx.restore()
  if (mode === 'wasted') grayscale(ctx, W, H)

  // card nella stessa posizione che ha a schermo
  // banner sotto, card sopra (come a schermo)
  if (mode !== 'custom') drawBanner(ctx, mode, mission.reward, W, H)
  const k = W / stage.width
  drawMissionCard(ctx, mission, card.x * k, card.y * k, card.width * k, input.tag, input.statusText)

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Scatto non riuscito'))), 'image/png'),
  )
}
