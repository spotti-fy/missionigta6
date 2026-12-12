import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createMap, onMapClick, type LatLng, type MapInstance } from '../../services/mapService'
import { useToast } from '../ui/ToastContext'
import { MapContext } from './MapContext'
import MapSkeleton from './MapSkeleton'

interface Props {
  center?: LatLng
  zoom?: number
  onClick?: (p: LatLng) => void
  onReady?: (map: MapInstance) => void
  /** Overlay (hint, ecc.) e marker (<MapMarker>) */
  children?: ReactNode
}

/** Mappa reale MapLibre + OpenFreeMap con stile GTA (§3). */
export default function MissionMap({ center, zoom, onClick, onReady, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapInstance | null>(null)
  const [loaded, setLoaded] = useState(false)
  const toast = useToast()
  const clickRef = useRef(onClick)
  const readyRef = useRef(onReady)
  const toastRef = useRef(toast)

  useEffect(() => {
    clickRef.current = onClick
    readyRef.current = onReady
    toastRef.current = toast
  })

  useEffect(() => {
    if (!containerRef.current) return
    const m = createMap({ container: containerRef.current, center, zoom, onError: (msg) => toastRef.current(msg, 'error') })
    const offClick = onMapClick(m, (p) => clickRef.current?.(p))
    m.once('load', () => setLoaded(true))
    setMap(m)
    readyRef.current?.(m)
    return () => {
      offClick()
      m.remove()
      setMap(null)
      setLoaded(false)
    }
    // la mappa viene creata una sola volta; center/zoom sono solo iniziali
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#e6e9ef]">
      {/* stile inline: il CSS di MapLibre imposta position: relative su .maplibregl-map */}
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />
      {!loaded && <MapSkeleton />}
      <MapContext.Provider value={map}>{map && children}</MapContext.Provider>
    </div>
  )
}
