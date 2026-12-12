/**
 * Disegno su canvas della MissionCard e dei banner (MISSIONE COMPIUTA / WASTED) per lo scatto.
 * Ricalca la variante "camera" di MissionCard: stessi colori, stesse proporzioni.
 */
import type { Mission } from '../types/mission'
import { getCategory } from './categories'
import { STATUS_LABEL, appreciationText, initialOf } from './missionText'

const C = {
  navy800: '#1b2240',
  line: '#343b63',
  pink: '#f46aa8',
  ink: '#f3f4fb',
  muted: '#a4a9c8',
  navy900: '#141a30',
  gold: '#ffd166',
  red: '#e5383b',
}
const DISPLAY = '"Barlow Condensed", "Arial Narrow", sans-serif'
const BODY = 'Figtree, system-ui, sans-serif'

export async function ensureFonts(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load(`800 40px ${DISPLAY}`),
      document.fonts.load(`700 20px ${DISPLAY}`),
      document.fonts.load(`500 18px ${BODY}`),
    ])
  } catch {
    /* si usano i font di riserva */
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 3): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width <= maxWidth || !line) line = test
    else {
      lines.push(line)
      line = w
    }
  }
  if (line) lines.push(line)
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, '') + '…'
    return kept
  }
  return lines
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  // cuore pieno con baricentro in (x, y)
  const s = size / 2
  ctx.save()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x, y + s * 0.9)
  ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.7, y - s * 1.3, x, y - s * 0.45)
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9)
  ctx.fill()
  ctx.restore()
}

function pinIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const r = size * 0.32
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(1, size * 0.1)
  ctx.beginPath()
  ctx.arc(x, y - size * 0.12, r, Math.PI * 0.85, Math.PI * 2.15)
  ctx.lineTo(x, y + size * 0.45)
  ctx.closePath()
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(x, y - size * 0.12, r * 0.35, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

/**
 * Disegna la card con il bordo sinistro-alto in (x, y) e larghezza `width` (px del canvas).
 * Le misure interne sono proporzionali a una card larga 460 px.
 */
export function drawMissionCard(ctx: CanvasRenderingContext2D, m: Mission, x: number, y: number, width: number, tag?: string, statusText?: string) {
  const k = width / 460
  const pad = 20 * k
  const inner = width - pad * 2
  const badge = 64 * k
  const gap = 14 * k

  // misura il contenuto per calcolare l'altezza
  ctx.font = `800 ${46 * k}px ${DISPLAY}`
  const titleLines = wrap(ctx, (m.title || 'Nuova missione').toUpperCase(), inner - badge - gap, 3)
  const titleLH = 44 * k
  const titleBlock = Math.max(badge, titleLines.length * titleLH)
  ctx.font = `400 ${18 * k}px ${BODY}`
  const noteLines = m.note ? wrap(ctx, m.note, inner, 3) : []
  const height = pad + 18 * k + 8 * k + titleBlock + 14 * k + 26 * k + noteLines.length * 26 * k + 14 * k + 1 + 14 * k + 20 * k + pad

  // ombra + sfondo
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.5)'
  ctx.shadowBlur = 40 * k
  ctx.shadowOffsetY = 14 * k
  ctx.fillStyle = C.navy800
  ctx.fillRect(x, y, width, height)
  ctx.restore()
  ctx.strokeStyle = C.line
  ctx.lineWidth = Math.max(1, k)
  ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)
  ctx.fillStyle = C.pink
  ctx.fillRect(x, y, width, 3 * Math.max(1, k * 1.3))

  // tag in alto a destra
  if (tag) {
    ctx.font = `800 ${17 * k}px ${DISPLAY}`
    const tw = ctx.measureText(tag.toUpperCase()).width + 24 * k
    ctx.fillStyle = C.pink
    ctx.fillRect(x + width - tw - 8 * k, y, tw, 30 * k)
    ctx.fillStyle = C.navy900
    ctx.textBaseline = 'middle'
    ctx.fillText(tag.toUpperCase(), x + width - tw - 8 * k + 12 * k, y + 16 * k)
  }

  let cy = y + pad
  ctx.textBaseline = 'top'
  ctx.font = `700 ${15 * k}px ${DISPLAY}`
  ctx.fillStyle = C.pink
  ctx.fillText(getCategory(m.category).label.toUpperCase(), x + pad, cy)
  cy += 18 * k + 8 * k

  // badge iniziale + titolo
  ctx.fillStyle = C.pink
  ctx.fillRect(x + pad, cy + (titleBlock - badge) / 2, badge, badge)
  ctx.fillStyle = C.navy900
  ctx.font = `800 ${48 * k}px ${DISPLAY}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(initialOf(m.senderName), x + pad + badge / 2, cy + titleBlock / 2 + 2 * k)
  ctx.textAlign = 'left'
  ctx.fillStyle = C.ink
  ctx.font = `800 ${46 * k}px ${DISPLAY}`
  const ty = cy + (titleBlock - titleLines.length * titleLH) / 2
  titleLines.forEach((l, i) => ctx.fillText(l, x + pad + badge + gap, ty + titleLH * i + titleLH / 2))
  cy += titleBlock + 14 * k

  // +♥♥♥ Mittente apprezzerà…
  ctx.textBaseline = 'middle'
  ctx.fillStyle = C.pink
  ctx.font = `800 ${22 * k}px ${DISPLAY}`
  ctx.fillText('+', x + pad, cy + 13 * k)
  let hx = x + pad + 16 * k
  for (let i = 0; i < m.reward; i++) {
    heart(ctx, hx + 9 * k, cy + 13 * k, 20 * k, C.pink)
    hx += 22 * k
  }
  ctx.fillStyle = C.ink
  ctx.font = `500 ${18 * k}px ${BODY}`
  ctx.fillText(`${m.senderName} ${appreciationText(m.reward)}`, hx + 8 * k, cy + 13 * k)
  cy += 26 * k

  ctx.font = `400 ${18 * k}px ${BODY}`
  ctx.fillStyle = 'rgba(243,244,251,0.9)'
  noteLines.forEach((l) => {
    ctx.fillText(l, x + pad, cy + 13 * k)
    cy += 26 * k
  })
  cy += 14 * k

  ctx.fillStyle = C.line
  ctx.fillRect(x + pad, cy, inner, Math.max(1, k))
  cy += 14 * k

  // footer: luogo + stato
  ctx.fillStyle = C.muted
  ctx.font = `400 ${16 * k}px ${BODY}`
  const status = statusText ?? STATUS_LABEL[m.status]
  const sw = ctx.measureText(status).width
  pinIcon(ctx, x + pad + 8 * k, cy + 10 * k, 18 * k, C.muted)
  let place = m.placeName || 'Nessun luogo'
  const maxPlace = inner - sw - 40 * k
  while (ctx.measureText(place).width > maxPlace && place.length > 4) place = place.slice(0, -2)
  if (place !== (m.placeName || 'Nessun luogo')) place += '…'
  ctx.fillText(place, x + pad + 24 * k, cy + 10 * k)
  ctx.textAlign = 'right'
  ctx.fillText(status, x + width - pad, cy + 10 * k)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
}

/** Banner centrale: "MISSIONE COMPIUTA" oro (+cuori RISPETTO) o "WASTED" rosso, con ombra nera netta. */
export function drawBanner(ctx: CanvasRenderingContext2D, kind: 'passed' | 'wasted', reward: number, W: number, H: number) {
  const size = Math.min(W * (kind === 'passed' ? 0.095 : 0.16), H * 0.16)
  const cy = H * 0.62
  ctx.save()
  ctx.fillStyle = 'rgba(0,0,0,0.5)'
  ctx.fillRect(0, cy - size * 0.95, W, size * (kind === 'passed' ? 2.2 : 1.9))
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 ${size}px ${DISPLAY}`
  const text = kind === 'passed' ? 'MISSIONE COMPIUTA' : 'WASTED'
  const off = Math.max(2, size * 0.06)
  ctx.fillStyle = '#000'
  ctx.fillText(text, W / 2 + off, cy + off)
  ctx.fillStyle = kind === 'passed' ? C.gold : C.red
  ctx.fillText(text, W / 2, cy)
  if (kind === 'passed') {
    const s2 = size * 0.42
    ctx.font = `800 ${s2}px ${DISPLAY}`
    const label = 'RISPETTO'
    const hearts = reward * s2 * 0.95 + s2 * 0.5
    const total = hearts + s2 * 0.4 + ctx.measureText(label).width
    let x = W / 2 - total / 2
    const y = cy + size * 0.78
    ctx.textAlign = 'left'
    ctx.fillStyle = '#000'
    ctx.fillText('+', x + off * 0.6, y + off * 0.6)
    ctx.fillStyle = C.pink
    ctx.fillText('+', x, y)
    x += s2 * 0.5
    for (let i = 0; i < reward; i++) {
      heart(ctx, x + s2 * 0.42 + off * 0.5, y + off * 0.5, s2 * 0.85, '#000')
      heart(ctx, x + s2 * 0.42, y, s2 * 0.85, C.pink)
      x += s2 * 0.95
    }
    x += s2 * 0.4
    ctx.fillStyle = '#000'
    ctx.fillText(label, x + off * 0.6, y + off * 0.6)
    ctx.fillStyle = '#fff'
    ctx.fillText(label, x, y)
  }
  ctx.restore()
}
