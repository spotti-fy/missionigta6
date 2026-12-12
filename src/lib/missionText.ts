import type { MissionStatus, Reward } from '../types/mission'

/** 1 = "apprezzerà", 2 = "apprezzerà molto", 3 = "apprezzerà tantissimo" (§5) */
export function appreciationText(reward: Reward): string {
  if (reward === 3) return 'apprezzerà tantissimo'
  if (reward === 2) return 'apprezzerà molto'
  return 'apprezzerà'
}

export const STATUS_LABEL: Record<MissionStatus, string> = {
  open: 'In attesa',
  accepted: 'Accettata',
  completed: 'Compiuta',
  failed: 'Fallita',
}

export function initialOf(name: string): string {
  return (name.trim()[0] ?? '?').toUpperCase()
}

/** Distanza in formato italiano: "850 m", "1,1 km" */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  return `${(meters / 1000).toLocaleString('it-IT', { maximumFractionDigits: 1 })} km`
}
