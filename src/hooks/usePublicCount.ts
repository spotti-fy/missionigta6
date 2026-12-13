import { useEffect, useState } from 'react'
import { countPublicMissions } from '../services/publicService'
import { isSupabaseConfigured } from '../services/supabaseClient'
import { FEATURES } from '../config/features'

/** Numero di missioni pubbliche per la tab "GLOBALE (n)". Si aggiorna ogni minuto e quando cambia `refreshKey`. */
export function usePublicCount(refreshKey: unknown): number | null {
  const [count, setCount] = useState<number | null>(null)
  useEffect(() => {
    if (!isSupabaseConfigured || !FEATURES.globale) return
    let cancelled = false
    const load = () =>
      countPublicMissions()
        .then((n) => !cancelled && setCount(n))
        .catch(() => {})
    load()
    const t = window.setInterval(load, 60000)
    return () => {
      cancelled = true
      window.clearInterval(t)
    }
  }, [refreshKey])
  return count
}
