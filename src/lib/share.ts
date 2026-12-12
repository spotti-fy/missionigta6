import type { Mission } from '../types/mission'
import { appUrl } from './appUrl'
import { appreciationText } from './missionText'

export function missionUrl(slug: string): string {
  return appUrl(`/m/${slug}`)
}

export function shareText(m: Pick<Mission, 'reward' | 'senderName' | 'title'>): string {
  return `+${'♥'.repeat(m.reward)} ${m.senderName} ${appreciationText(m.reward)}: ${m.title}`
}

/**
 * Condivide il link della missione: Web Share API se disponibile, altrimenti copia negli appunti.
 * Ritorna "shared", "copied" oppure "cancelled".
 */
export async function shareMission(m: Mission): Promise<'shared' | 'copied' | 'cancelled'> {
  const url = missionUrl(m.slug)
  const data = { title: 'Nuova missione per te', text: shareText(m), url }
  if (typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare(data))) {
    try {
      await navigator.share(data)
      return 'shared'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled'
      // altri errori: ripiega sulla copia
    }
  }
  await copyText(url)
  return 'copied'
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
}
