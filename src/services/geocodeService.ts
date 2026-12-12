/** Geocoding tramite Photon (komoot), gratuito e senza chiave (§3). */
import type { LatLng } from './mapService'

const BASE = 'https://photon.komoot.io'
/**
 * Il server pubblico di Photon accetta solo lang = default, en, de, fr: con 'it' risponde 400.
 * 'default' usa i nomi locali, quindi in Italia restano in italiano.
 */
const PHOTON_LANG = 'default'

export interface Place {
  id: string
  name: string
  /** Città / zona, per la seconda riga del dropdown */
  context: string
  lat: number
  lng: number
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] }
  properties: {
    osm_id?: number
    osm_type?: string
    name?: string
    street?: string
    housenumber?: string
    city?: string
    town?: string
    village?: string
    district?: string
    locality?: string
    county?: string
    state?: string
    country?: string
  }
}

export class GeocodeError extends Error {}

function toPlace(f: PhotonFeature, i: number): Place {
  const p = f.properties
  const street = p.street ? `${p.street}${p.housenumber ? ` ${p.housenumber}` : ''}` : ''
  const name = p.name || street || p.district || p.locality || p.city || p.town || p.village || 'Luogo senza nome'
  const city = p.city || p.town || p.village || p.county || ''
  const parts = [p.name && street ? street : '', city !== name ? city : '', !city ? p.state || p.country || '' : '']
  return {
    id: `${p.osm_type ?? ''}${p.osm_id ?? i}-${i}`,
    name,
    context: parts.filter(Boolean).join(', '),
    lat: f.geometry.coordinates[1],
    lng: f.geometry.coordinates[0],
  }
}

async function get(url: string, signal?: AbortSignal): Promise<PhotonFeature[]> {
  let res: Response
  try {
    res = await fetch(url, { signal })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new GeocodeError('Ricerca luoghi non disponibile, riprova tra poco')
  }
  if (!res.ok) throw new GeocodeError('Ricerca luoghi non disponibile, riprova tra poco')
  const data = (await res.json()) as { features?: PhotonFeature[] }
  return data.features ?? []
}

/** Ricerca con bias verso il centro mappa. */
export async function searchPlaces(query: string, bias?: LatLng, signal?: AbortSignal): Promise<Place[]> {
  const q = query.trim()
  if (q.length < 2) return []
  const params = new URLSearchParams({ q, lang: PHOTON_LANG, limit: '6' })
  if (bias) {
    params.set('lat', bias.lat.toFixed(5))
    params.set('lon', bias.lng.toFixed(5))
  }
  const features = await get(`${BASE}/api/?${params}`, signal)
  return features.map(toPlace)
}

/** Nome leggibile del punto toccato sulla mappa, es. "Via Roma, Sesto San Giovanni". */
export async function reverseGeocode(p: LatLng, signal?: AbortSignal): Promise<string | null> {
  const params = new URLSearchParams({ lat: p.lat.toFixed(6), lon: p.lng.toFixed(6), lang: PHOTON_LANG, limit: '1' })
  const features = await get(`${BASE}/reverse?${params}`, signal)
  if (!features[0]) return null
  const place = toPlace(features[0], 0)
  const city = features[0].properties.city || features[0].properties.town || features[0].properties.village
  return city && city !== place.name ? `${place.name}, ${city}` : place.name
}
