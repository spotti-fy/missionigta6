import { useEffect, useState } from 'react'
import type { LatLng } from '../services/mapService'

export type GeoStatus = 'pending' | 'granted' | 'denied' | 'unavailable'

/** Posizione dell'utente (se consentita). Richiede HTTPS, localhost va bene. */
export function useUserLocation(): { location: LatLng | null; status: GeoStatus } {
  const [location, setLocation] = useState<LatLng | null>(null)
  const [status, setStatus] = useState<GeoStatus>(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'pending' : 'unavailable',
  )

  useEffect(() => {
    if (!('geolocation' in navigator)) return
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setStatus('granted')
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 15000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [])

  return { location, status }
}
