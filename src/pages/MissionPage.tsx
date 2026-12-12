import { Check, Navigation } from 'lucide-react'
import { Link, useParams } from 'react-router'
import SplitLayout from '../components/layout/SplitLayout'
import MissionMap from '../components/map/MissionMap'
import MapMarker from '../components/map/MapMarker'
import { PIN_OFFSET } from '../components/map/PinWithCard'
import { useUserLocation } from '../hooks/useUserLocation'
import { distanceMeters } from '../services/mapService'
import { formatDistance } from '../lib/missionText'
import MissionPin from '../components/map/MissionPin'
import MissionCard from '../components/mission/MissionCard'
import Button from '../components/ui/Button'
import { findMockMission } from '../data/mockMissions'

/** Pagina missione condivisa /m/:slug (dati finti; completa in Fase 5). */
export default function MissionPage() {
  const { slug } = useParams()
  const mission = findMockMission(slug)
  const { location } = useUserLocation()

  if (!mission) {
    return (
      <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="font-display text-4xl font-extrabold uppercase">Missione non trovata</h1>
        <p className="text-muted">Il link potrebbe essere sbagliato o la missione è stata eliminata.</p>
        <Link to="/" className="font-display text-lg font-bold uppercase tracking-[0.06em] text-pink hover:text-pink-light">
          Torna alle missioni
        </Link>
      </div>
    )
  }

  const distance = location ? formatDistance(distanceMeters(location, mission)) : undefined
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mission.lat},${mission.lng}`

  const panel = (
    <>
      <p className="field-label mb-3">Missione per {mission.forLabel}</p>
      <MissionCard mission={mission} variant="large" />
      {distance && <p className="mt-2 text-sm text-muted">A {distance} da te</p>}
      <a
        href={mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-line bg-navy-800 px-4 font-display text-lg font-bold uppercase tracking-[0.06em] text-ink hover:border-pink hover:text-pink-light"
      >
        <Navigation size={18} aria-hidden />
        Apri in mappe
      </a>
    </>
  )

  const map = (
    <MissionMap center={mission} zoom={15}>
      <MapMarker position={mission} offset={PIN_OFFSET} label={mission.title}>
        <MissionPin category={mission.category} status={mission.status} active distance={distance} />
      </MapMarker>
    </MissionMap>
  )

  return (
    <SplitLayout
      panel={panel}
      map={map}
      action={
        <Button block disabled icon={<Check size={20} aria-hidden />}>
          Accetta missione
        </Button>
      }
    />
  )
}
