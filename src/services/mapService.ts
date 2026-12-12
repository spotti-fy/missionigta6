/**
 * Unico punto di contatto con MapLibre GL + OpenFreeMap (§3).
 * Il resto dell'app usa solo queste funzioni, così il provider è sostituibile.
 */
import * as maplibregl from 'maplibre-gl'
import type { Map as MlMap, Marker as MlMarker, StyleSpecification, ErrorEvent as MlErrorEvent } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'

// Il worker di MapLibre è un file separato: Vite lo copia in dist/ e qui gli diciamo dov'è
maplibregl.setWorkerUrl(workerUrl)

export type MapInstance = MlMap
export interface LatLng {
  lat: number
  lng: number
}

export const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty'
/** Città predefinita (richiesta utente): Sesto San Giovanni (MI) */
export const DEFAULT_CITY: LatLng = { lat: 45.5336, lng: 9.2342 }
export const DEFAULT_ZOOM = 13

const GTA = {
  water: '#29a3d0',
  land: '#e6e9ef',
  landuse: '#dde1e8',
  building: '#cdd2dd',
  park: '#8fc98a',
  major: '#f6edc4',
  majorCasing: '#e2d7a6',
  minor: '#ffffff',
  label: '#1b2240',
}

export interface CreateMapOptions {
  container: HTMLElement
  center?: LatLng
  zoom?: number
  interactive?: boolean
  onError?: (message: string) => void
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function createMap({ container, center = DEFAULT_CITY, zoom = DEFAULT_ZOOM, interactive = true, onError }: CreateMapOptions): MapInstance {
  const map = new maplibregl.Map({
    container,
    style: STYLE_URL,
    center: [center.lng, center.lat],
    zoom,
    interactive,
    attributionControl: false,
    dragRotate: false,
    pitchWithRotate: false,
  })
  map.touchZoomRotate.disableRotation()
  map.addControl(
    new maplibregl.AttributionControl({ compact: false, customAttribution: 'OpenFreeMap © OpenStreetMap' }),
    'bottom-right',
  )
  if (interactive) map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')

  map.on('style.load', () => applyGtaStyle(map))
  let reported = false
  map.on('error', (e: MlErrorEvent) => {
    // segnala solo il primo errore (es. tile o stile non raggiungibili)
    if (reported) return
    reported = true
    console.warn('[mappa]', e.error)
    onError?.('Impossibile caricare la mappa. Controlla la connessione.')
  })
  return map
}

/** Restyle a runtime in stile GTA: acqua blu, terra grigio chiaro, parchi verdi, strade crema, POI nascosti. */
export function applyGtaStyle(map: MapInstance): void {
  const style = map.getStyle() as StyleSpecification | undefined
  if (!style?.layers) return
  const set = (id: string, prop: string, value: string | number | string[]) => {
    try {
      map.setPaintProperty(id, prop as Parameters<MlMap['setPaintProperty']>[1], value)
    } catch {
      /* proprietà non valida per questo layer: ignora */
    }
  }
  const layout = (id: string, prop: string, value: string | number | string[]) => {
    try {
      map.setLayoutProperty(id, prop as Parameters<MlMap['setLayoutProperty']>[1], value)
    } catch {
      /* ignora */
    }
  }

  for (const layer of style.layers) {
    const id = layer.id
    const lid = id.toLowerCase()
    switch (layer.type) {
      case 'background':
        set(id, 'background-color', GTA.land)
        break
      case 'fill':
        if (/water|ocean|sea|lake|river/.test(lid)) set(id, 'fill-color', GTA.water)
        else if (/park|wood|forest|grass|meadow|scrub|garden|pitch|golf|cemetery/.test(lid)) set(id, 'fill-color', GTA.park)
        else if (/building/.test(lid)) set(id, 'fill-color', GTA.building)
        else if (/landuse|landcover|residential|aeroway/.test(lid)) set(id, 'fill-color', GTA.landuse)
        break
      case 'fill-extrusion':
        if (/building/.test(lid)) layout(id, 'visibility', 'none')
        break
      case 'line':
        if (/water|river|canal|stream/.test(lid)) set(id, 'line-color', GTA.water)
        else if (/motorway|trunk|primary|major/.test(lid)) set(id, 'line-color', /casing/.test(lid) ? GTA.majorCasing : GTA.major)
        else if (/highway|road|street|minor|secondary|tertiary|service|path|track|bridge|tunnel/.test(lid) && !/casing/.test(lid))
          set(id, 'line-color', GTA.minor)
        break
      case 'symbol':
        if (/poi|housenumber|transit|airport|aerodrome|mountain|peak|shield|oneway/.test(lid)) {
          layout(id, 'visibility', 'none')
        } else if (/place|city|town|village|suburb|country|state|label/.test(lid) && !/road|highway|street|water/.test(lid)) {
          set(id, 'text-color', GTA.label)
          set(id, 'text-halo-color', '#ffffff')
          set(id, 'text-halo-width', 2)
          layout(id, 'text-font', ['Noto Sans Bold'])
        } else if (/water/.test(lid)) {
          set(id, 'text-color', '#ffffff')
          set(id, 'text-halo-color', '#1f7fa6')
        }
        break
    }
  }
}

export function onMapClick(map: MapInstance, cb: (p: LatLng) => void): () => void {
  const handler = (e: maplibregl.MapMouseEvent) => cb({ lat: e.lngLat.lat, lng: e.lngLat.lng })
  map.on('click', handler)
  return () => {
    map.off('click', handler)
  }
}

/** offset in px: sposta il punto rispetto al centro (es. per lasciare spazio alla card a destra del pin). */
export function flyTo(map: MapInstance, p: LatLng, zoom?: number, offset: [number, number] = [0, 0]): void {
  const opts = { center: [p.lng, p.lat] as [number, number], zoom: zoom ?? Math.max(map.getZoom(), 15), offset }
  if (prefersReducedMotion()) map.jumpTo(opts)
  else map.flyTo({ ...opts, speed: 1.6 })
}

export function getCenter(map: MapInstance): LatLng {
  const c = map.getCenter()
  return { lat: c.lat, lng: c.lng }
}

export interface MarkerHandle {
  setPosition: (p: LatLng) => void
  remove: () => void
}

/** Marker HTML custom ancorato in alto a sinistra con offset in pixel (per allineare la punta del pin). */
export function addHtmlMarker(map: MapInstance, el: HTMLElement, p: LatLng, offset: [number, number]): MarkerHandle {
  const marker: MlMarker = new maplibregl.Marker({ element: el, anchor: 'top-left', offset }).setLngLat([p.lng, p.lat]).addTo(map)
  return {
    setPosition: (q) => marker.setLngLat([q.lng, q.lat]),
    remove: () => marker.remove(),
  }
}

/** Distanza in metri tra due punti (haversine). */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371000
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export interface ViewState {
  /** [ovest, sud, est, nord] */
  bounds: [number, number, number, number]
  zoom: number
}

export function getView(map: MapInstance): ViewState {
  const b = map.getBounds()
  return { bounds: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], zoom: map.getZoom() }
}

/** Notifica quando la vista cambia (fine pan/zoom). Ritorna la funzione per smettere. */
export function onViewChange(map: MapInstance, cb: (v: ViewState) => void): () => void {
  const handler = () => cb(getView(map))
  map.on('moveend', handler)
  if (map.loaded()) handler()
  else map.once('load', handler)
  return () => {
    map.off('moveend', handler)
  }
}

export function easeToZoom(map: MapInstance, p: LatLng, zoom: number): void {
  if (prefersReducedMotion()) map.jumpTo({ center: [p.lng, p.lat], zoom })
  else map.easeTo({ center: [p.lng, p.lat], zoom, duration: 500 })
}
