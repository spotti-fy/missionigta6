import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { addHtmlMarker, type LatLng, type MarkerHandle } from '../../services/mapService'
import { useMapInstance } from './MapContext'

interface Props {
  position: LatLng
  /** Offset in px dall'angolo in alto a sinistra dell'elemento alla coordinata */
  offset: [number, number]
  onClick?: () => void
  front?: boolean
  label?: string
  children: ReactNode
}

/** Marker HTML con contenuto React (portal dentro l'elemento del marker). */
export default function MapMarker({ position, offset, onClick, front, label, children }: Props) {
  const map = useMapInstance()
  const [el] = useState(() => document.createElement('div'))
  const handle = useRef<MarkerHandle | null>(null)
  const clickRef = useRef(onClick)

  useEffect(() => {
    clickRef.current = onClick
    el.style.cursor = onClick ? 'pointer' : ''
    if (label) el.setAttribute('aria-label', label)
  })

  useEffect(() => {
    if (!map) return
    const h = addHtmlMarker(map, el, position, offset)
    handle.current = h
    const click = (e: MouseEvent) => {
      e.stopPropagation()
      clickRef.current?.()
    }
    el.addEventListener('click', click)
    return () => {
      el.removeEventListener('click', click)
      h.remove()
      handle.current = null
    }
    // ricrea solo se cambia la mappa o l'offset
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, el, offset[0], offset[1]])

  useEffect(() => {
    handle.current?.setPosition(position)
  }, [position])

  useEffect(() => {
    el.style.zIndex = front ? '3' : '1'
  }, [el, front])

  return createPortal(children, el)
}
