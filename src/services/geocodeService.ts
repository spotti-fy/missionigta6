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
  // (per i civici Photon non dà "name": il nome diventa "Via X 12")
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
  const params = new URLSearchParams({ q, lang: PHOTON_LANG, limit: '8' })
  if (bias) {
    // bias forte verso la zona inquadrata: via e civici vicini prima di omonimi lontani
    params.set('lat', bias.lat.toFixed(5))
    params.set('lon', bias.lng.toFixed(5))
    params.set('zoom', '12')
    params.set('location_bias_scale', '0.1')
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

// ---------------------------------------------------------------------
// Ricerca indirizzo precisa con Nominatim (OpenStreetMap), solo su richiesta esplicita.
// Policy Nominatim: niente autocompletamento mentre si scrive, massimo 1 richiesta al secondo.
// ---------------------------------------------------------------------
const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
let lastNominatim = 0

interface NominatimResult {
  place_id: number
  lat: string
  lon: string
  name?: string
  display_name: string
  address?: {
    road?: string
    pedestrian?: string
    house_number?: string
    city?: string
    town?: string
    village?: string
    suburb?: string
    county?: string
  }
}

export async function searchAddressPrecise(query: string, bias?: LatLng, signal?: AbortSignal): Promise<Place[]> {
  const q = query.trim()
  if (q.length < 3) return []
  const wait = 1100 - (Date.now() - lastNominatim)
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  lastNominatim = Date.now()
  const params = new URLSearchParams({ q, format: 'jsonv2', addressdetails: '1', limit: '8', 'accept-language': 'it', countrycodes: 'it' })
  if (bias) {
    // riquadro ~25 km attorno al centro mappa: preferito, non obbligatorio
    const d = 0.2
    params.set('viewbox', [bias.lng - d, bias.lat + d, bias.lng + d, bias.lat - d].map((n) => n.toFixed(4)).join(','))
  }
  let res: Response
  try {
    res = await fetch(`${NOMINATIM}?${params}`, { signal, headers: { Accept: 'application/json' } })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new GeocodeError('Ricerca indirizzo non disponibile, riprova tra poco')
  }
  if (!res.ok) throw new GeocodeError('Ricerca indirizzo non disponibile, riprova tra poco')
  const data = (await res.json()) as NominatimResult[]
  return data.map((r) => {
    const a = r.address ?? {}
    const road = a.road || a.pedestrian
    const street = road ? `${road}${a.house_number ? ` ${a.house_number}` : ''}` : ''
    const city = a.city || a.town || a.village || a.county || ''
    const name = street && (!r.name || r.name === road) ? street : r.name || street || r.display_name.split(',')[0]
    return {
      id: `n${r.place_id}`,
      name,
      context: [street && name !== street ? street : '', city].filter(Boolean).join(', '),
      lat: Number(r.lat),
      lng: Number(r.lon),
    }
  })
}
