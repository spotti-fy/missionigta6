import { useCallback, useEffect, useState } from 'react'
import type { Mission } from '../types/mission'
import { listAssignedToMe } from '../services/missionService'

/** Missioni assegnate al mio account. */
export function useAssignedMissions(userId: string | undefined) {
  const [missions, setMissions] = useState<Mission[]>([])
  const [loading, setLoading] = useState(false)

  const reload = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    try {
      setMissions(await listAssignedToMe(userId))
    } catch {
      setMissions([])
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (!userId) {
      setMissions([])
      return
    }
    reload()
  }, [userId, reload])

  return { missions, loading, reload }
}
