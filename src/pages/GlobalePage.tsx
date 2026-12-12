import SplitLayout from '../components/layout/SplitLayout'
import MapPlaceholder from '../components/map/MapPlaceholder'
import MissionPin from '../components/map/MissionPin'
import PanelHeader from '../components/mission/PanelHeader'
import MissionRow from '../components/mission/MissionRow'
import { useToast } from '../components/ui/ToastContext'
import { MOCK_MISSIONS } from '../data/mockMissions'

export default function GlobalePage() {
  const toast = useToast()
  const publicMissions = MOCK_MISSIONS.filter((m) => m.visibility === 'public')

  const panel = (
    <>
      <PanelHeader title="Globale" subtitle="Le missioni pubbliche di tutti (dati di esempio, completo in Fase 6)" />
      <div className="mt-5 flex flex-col gap-2">
        {publicMissions.map((m) => (
          <MissionRow key={m.id} mission={m} onClick={() => toast('Disponibile in Fase 6')} />
        ))}
      </div>
    </>
  )

  const map = (
    <MapPlaceholder>
      <div className="absolute left-[30%] top-[35%]">
        <MissionPin category="regali" status="accepted" />
      </div>
      <div className="absolute left-[60%] top-[60%]">
        <MissionPin category="casa" status="completed" />
      </div>
    </MapPlaceholder>
  )

  return <SplitLayout panel={panel} map={map} />
}
