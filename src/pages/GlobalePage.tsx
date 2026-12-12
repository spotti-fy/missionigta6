import { useRef, useState } from 'react'
import SplitLayout from '../components/layout/SplitLayout'
import MissionMap from '../components/map/MissionMap'
import MapMarker from '../components/map/MapMarker'
import MissionPin from '../components/map/MissionPin'
import PinWithCard from '../components/map/PinWithCard'
import { PIN_OFFSET } from '../components/map/pinGeometry'
import PanelHeader from '../components/mission/PanelHeader'
import MissionRow from '../components/mission/MissionRow'
import { MOCK_MISSIONS } from '../data/mockMissions'
import { cardOffset } from '../hooks/useCardOffset'
import { flyTo, type MapInstance } from '../services/mapService'

export default function GlobalePage() {
  const publicMissions = MOCK_MISSIONS.filter((m) => m.visibility === 'public')
  const [activeId, setActiveId] = useState<string | null>(null)
  const mapRef = useRef<MapInstance | null>(null)

  const panel = (
    <>
      <PanelHeader title="Globale" subtitle="Le missioni pubbliche di tutti (dati di esempio, completo in Fase 6)" />
      <div className="mt-5 flex flex-col gap-2">
        {publicMissions.map((m) => (
          <MissionRow
            key={m.id}
            mission={m}
            onClick={() => {
              setActiveId(m.id)
              if (mapRef.current) flyTo(mapRef.current, m, undefined, cardOffset(mapRef.current.getContainer()))
            }}
          />
        ))}
      </div>
    </>
  )

  const map = (
    <MissionMap onReady={(m) => (mapRef.current = m)} onClick={() => setActiveId(null)}>
      {publicMissions.map((m) => (
        <MapMarker key={m.id} position={m} offset={PIN_OFFSET} front={activeId === m.id} label={m.title} onClick={() => setActiveId(m.id)}>
          {activeId === m.id ? <PinWithCard mission={m} /> : <MissionPin category={m.category} status={m.status} />}
        </MapMarker>
      ))}
    </MissionMap>
  )

  return <SplitLayout panel={panel} map={map} />
}
