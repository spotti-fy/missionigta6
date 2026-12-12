import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import SplitLayout from '../components/layout/SplitLayout'
import FilterChips from '../components/global/FilterChips'
import ReportButton from '../components/global/ReportButton'
import ClusterMarker from '../components/map/ClusterMarker'
import MissionMap from '../components/map/MissionMap'
import MapMarker from '../components/map/MapMarker'
import MissionPin from '../components/map/MissionPin'
import PinWithCard from '../components/map/PinWithCard'
import { CLUSTER_OFFSET, PIN_OFFSET } from '../components/map/pinGeometry'
import PanelHeader from '../components/mission/PanelHeader'
import MissionRow from '../components/mission/MissionRow'
import { useToast } from '../components/ui/ToastContext'
import { cardOffset } from '../hooks/useCardOffset'
import { useClusters } from '../hooks/useClusters'
import { useUserLocation } from '../hooks/useUserLocation'
import { formatDistance } from '../lib/missionText'
import { distanceMeters, easeToZoom, flyTo, onViewChange, type MapInstance, type ViewState } from '../services/mapService'
import { listPublicMissions, reportMission, type PublicMission } from '../services/publicService'
import { isSupabaseConfigured } from '../services/supabaseClient'
import type { CategoryId } from '../types/mission'

const NEAR_METERS = 5000

function timeAgo(iso: string): string {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 1) return 'ora'
  if (min < 60) return `${min} min fa`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} h fa`
  const d = Math.round(h / 24)
  return d === 1 ? 'ieri' : `${d} giorni fa`
}

/** Tab Globale (§7): missioni pubbliche di tutti, solo nickname, coordinate arrotondate. */
export default function GlobalePage() {
  const [missions, setMissions] = useState<PublicMission[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [nearMe, setNearMe] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [view, setView] = useState<ViewState | null>(null)
  const mapRef = useRef<MapInstance | null>(null)
  const { user } = useAuth()
  const { location, status: geoStatus } = useUserLocation()
  const toast = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isSupabaseConfigured) return
    listPublicMissions()
      .then(setMissions)
      .catch(() => toast('Impossibile caricare le missioni pubbliche', 'error'))
      .finally(() => setLoading(false))
  }, [toast])

  const filtered = useMemo(
    () =>
      missions.filter(
        (m) => (!category || m.category === category) && (!nearMe || (location && distanceMeters(location, m) <= NEAR_METERS)),
      ),
    [missions, category, nearMe, location],
  )
  const clusters = useClusters(filtered, view)

  const toggleNear = (v: boolean) => {
    if (v && !location) {
      toast(geoStatus === 'denied' ? 'Posizione non consentita: attivala nel browser per vedere le missioni vicine' : 'Sto cercando la tua posizione…', 'error')
      if (geoStatus === 'denied') return
    }
    setNearMe(v)
    if (v && location && mapRef.current) flyTo(mapRef.current, location, 13)
  }

  const open = (m: PublicMission) => {
    setActiveId(m.id)
    if (mapRef.current) flyTo(mapRef.current, m, undefined, cardOffset(mapRef.current.getContainer()))
  }

  const report = async (m: PublicMission, reason: string) => {
    if (!user) {
      toast('Accedi per segnalare una missione')
      navigate('/accedi?next=/globale')
      return
    }
    try {
      await reportMission(m.id, reason)
      setMissions((list) => list.map((x) => (x.id === m.id ? { ...x, reportedByMe: true } : x)))
      toast('Grazie, segnalazione inviata')
    } catch {
      toast('Segnalazione non riuscita', 'error')
    }
  }

  const dist = (m: PublicMission) => (location ? formatDistance(distanceMeters(location, m)) : undefined)

  const panel = (
    <>
      <PanelHeader title="Globale" subtitle="Le missioni pubbliche di tutti, le più recenti per prime" />
      <div className="mt-4">
        <FilterChips category={category} onCategory={setCategory} nearMe={nearMe} onNearMe={toggleNear} />
      </div>
      <p className="mt-3 text-xs text-muted">
        {loading ? 'Caricamento…' : `${filtered.length} ${filtered.length === 1 ? 'missione' : 'missioni'}`}
        {nearMe && ' entro 5 km'} · posizioni approssimate (~100 m)
      </p>
      <div className="mt-2 flex flex-col gap-2">
        {loading ? (
          [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[60px] rounded-sm" />)
        ) : filtered.length === 0 ? (
          <p className="rounded-sm border border-dashed border-line p-4 text-sm text-muted">
            {missions.length === 0
              ? 'Nessuna missione pubblica ancora — creane una e rendila PUBBLICA con il pulsante in alto nella tab Missioni.'
              : 'Nessuna missione con questi filtri.'}
          </p>
        ) : (
          filtered.map((m) => (
            <MissionRow
              key={m.id}
              mission={m}
              active={activeId === m.id}
              subtitle={`${m.senderName} · ${timeAgo(m.createdAt)} · ${m.placeName}`}
              onClick={() => open(m)}
              actions={<ReportButton reported={m.reportedByMe} onReport={(r) => report(m, r)} />}
            />
          ))
        )}
      </div>
    </>
  )

  const map = (
    <MissionMap
      onReady={(m) => {
        mapRef.current = m
        onViewChange(m, setView)
      }}
      onClick={() => setActiveId(null)}
    >
      {clusters.map((c) =>
        c.kind === 'cluster' ? (
          <MapMarker
            key={`c${c.id}`}
            position={c}
            offset={CLUSTER_OFFSET}
            label={`${c.count} missioni`}
            onClick={() => mapRef.current && easeToZoom(mapRef.current, c, c.expansionZoom)}
          >
            <ClusterMarker count={c.count} />
          </MapMarker>
        ) : (
          <MapMarker
            key={c.item.id}
            position={c.item}
            offset={PIN_OFFSET}
            front={activeId === c.item.id}
            label={c.item.title}
            onClick={() => setActiveId(activeId === c.item.id ? null : c.item.id)}
          >
            {activeId === c.item.id ? (
              <PinWithCard mission={c.item} distance={dist(c.item)} />
            ) : (
              <MissionPin category={c.item.category} status={c.item.status} />
            )}
          </MapMarker>
        ),
      )}
    </MissionMap>
  )

  return <SplitLayout panel={panel} map={map} />
}
