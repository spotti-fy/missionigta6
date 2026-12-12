import { useCallback, useEffect, useState } from 'react'
import type { Mission } from '../types/mission'
import { listMyMissions } from '../services/missionService'

/** Le missioni create dall'utente loggato. */
export function useMyMissions(userId: string | undefined, onError: (msg: string) => void) {
  const [missions, setMissions] = useState<Mission[]>([])
  const [loading, setLoading] = useState(false)

  const reload = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    try {
      setMissions(await listMyMissions(userId))
    } catch {
      onError('Impossibile caricare le tue missioni')
    } finally {
      setLoading(false)
    }
    // onError è stabile (toast)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  useEffect(() => {
    if (!userId) {
      setMissions([])
      return
    }
    reload()
  }, [userId, reload])

  return { missions, setMissions, loading, reload }
}
