import { MapPin as MapPinIcon, Share2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import SplitLayout from '../components/layout/SplitLayout'
import MissionMap from '../components/map/MissionMap'
import MapHint from '../components/map/MapHint'
import MapMarker from '../components/map/MapMarker'
import MissionPin from '../components/map/MissionPin'
import PinWithCard from '../components/map/PinWithCard'
import { PIN_OFFSET } from '../components/map/pinGeometry'
import PlaceSearch from '../components/map/PlaceSearch'
import PanelHeader, { PencilButton } from '../components/mission/PanelHeader'
import VisibilityToggle from '../components/mission/VisibilityToggle'
import MissionRow from '../components/mission/MissionRow'
import Button from '../components/ui/Button'
import FieldLabel from '../components/ui/FieldLabel'
import { useToast } from '../components/ui/ToastContext'
import { useAuth } from '../auth/AuthContext'
import { MOCK_DRAFT, MOCK_MISSIONS } from '../data/mockMissions'
import { cardOffset } from '../hooks/useCardOffset'
import { useUserLocation } from '../hooks/useUserLocation'
import { GeocodeError, reverseGeocode } from '../services/geocodeService'
import { distanceMeters, flyTo, getCenter, type LatLng, type MapInstance } from '../services/mapService'
import { formatDistance } from '../lib/missionText'
import type { Mission, Visibility } from '../types/mission'

interface Draft extends LatLng {
  placeName: string
  resolving: boolean
}

export default function MissioniPage() {
  const [visibility, setVisibility] = useState<Visibility>('private')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const mapRef = useRef<MapInstance | null>(null)
  const centeredOnUser = useRef(false)
  const reverseCtrl = useRef<AbortController | null>(null)
  const toast = useToast()
  const { location } = useUserLocation()
  const { nickname } = useAuth()
  const others = MOCK_MISSIONS.filter((m) => m.id !== 'draft')

  // Centro iniziale: posizione dell'utente se disponibile (altrimenti resta Roma)
  useEffect(() => {
    if (location && mapRef.current && !centeredOnUser.current && !draft) {
      centeredOnUser.current = true
      flyTo(mapRef.current, location, 13)
    }
  }, [location, draft])

  const placeDraft = useCallback(
    (p: LatLng, name?: string) => {
      reverseCtrl.current?.abort()
      setActiveId('draft')
      if (name) {
        setDraft({ ...p, placeName: name, resolving: false })
        return
      }
      setDraft({ ...p, placeName: 'Ricerca indirizzo…', resolving: true })
      const ctrl = new AbortController()
      reverseCtrl.current = ctrl
      reverseGeocode(p, ctrl.signal)
        .then((n) => setDraft((d) => (d && d.lat === p.lat && d.lng === p.lng ? { ...d, placeName: n ?? 'Punto sulla mappa', resolving: false } : d)))
        .catch((e) => {
          if ((e as Error).name === 'AbortError') return
          setDraft((d) => (d ? { ...d, placeName: 'Punto sulla mappa', resolving: false } : d))
          toast(e instanceof GeocodeError ? e.message : 'Indirizzo non trovato', 'error')
        })
    },
    [toast],
  )

  const focus = (p: LatLng, keepZoom = false) => {
    const map = mapRef.current
    if (map) flyTo(map, p, keepZoom ? map.getZoom() : undefined, cardOffset(map.getContainer()))
  }

  const draftMission: Mission | null = draft ? { ...MOCK_DRAFT, senderName: nickname ?? MOCK_DRAFT.senderName, lat: draft.lat, lng: draft.lng, placeName: draft.placeName } : null
  const dist = (p: LatLng) => (location ? formatDistance(distanceMeters(location, p)) : undefined)

  const panel = (
    <>
      <PanelHeader
        title="Nuova missione"
        withChevron
        subtitle="Metti un pin e dai un nome alla missione"
        right={
          <>
            <VisibilityToggle value={visibility} onChange={setVisibility} />
            <PencilButton label="Modifica nome mittente" onClick={() => toast('Disponibile in Fase 4')} />
          </>
        }
      />

      <div className="mt-5 rounded-sm border border-line bg-navy-900/40 p-4">
        <FieldLabel htmlFor="dove">Dove</FieldLabel>
        <PlaceSearch
          id="dove"
          getBias={() => (mapRef.current ? getCenter(mapRef.current) : undefined)}
          onSelect={(p) => {
            placeDraft(p, p.context ? `${p.name}, ${p.context.split(', ').pop()}` : p.name)
            focus(p)
          }}
        />
        {draft && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-pink">
            <MapPinIcon size={14} aria-hidden />
            <span className={draft.resolving ? 'text-muted' : ''}>{draft.placeName}</span>
          </p>
        )}
        <p className="mt-3 text-xs text-muted">Missione, categoria e ricompensa arrivano in Fase 4: per ora la card usa dati di esempio.</p>
      </div>

      <div className="mt-6">
        <FieldLabel>Le mie missioni (esempio)</FieldLabel>
        <div className="flex flex-col gap-2">
          {others.map((m) => (
            <MissionRow
              key={m.id}
              mission={m}
              onClick={() => {
                setActiveId(m.id)
                focus(m)
              }}
            />
          ))}
        </div>
      </div>
    </>
  )

  const map = (
    <MissionMap
      onReady={(m) => {
        mapRef.current = m
      }}
      onClick={(p) => {
        placeDraft(p)
        // su schermi stretti sposta la mappa così la card accanto al pin resta visibile
        if ((mapRef.current?.getContainer().clientWidth ?? 1000) < 640) focus(p, true)
      }}
    >
      {!draft && <MapHint text="Tocca la mappa per mettere il pin" />}

      {others.map((m) => (
        <MapMarker
          key={m.id}
          position={m}
          offset={PIN_OFFSET}
          front={activeId === m.id}
          label={m.title}
          onClick={() => setActiveId(activeId === m.id ? null : m.id)}
        >
          {activeId === m.id ? <PinWithCard mission={m} distance={dist(m)} /> : <MissionPin category={m.category} status={m.status} />}
        </MapMarker>
      ))}

      {draftMission && (
        <MapMarker position={draftMission} offset={PIN_OFFSET} front={activeId === 'draft'} onClick={() => setActiveId('draft')}>
          {activeId === 'draft' ? (
            <PinWithCard mission={draftMission} tag="Nuova missione" preview distance={dist(draftMission)} />
          ) : (
            <MissionPin category={draftMission.category} active distance={dist(draftMission)} />
          )}
        </MapMarker>
      )}
    </MissionMap>
  )

  return (
    <SplitLayout
      panel={panel}
      map={map}
      action={
        <Button block disabled icon={<Share2 size={20} aria-hidden />}>
          Condividi missione
        </Button>
      }
    />
  )
}
