import { Share2 } from 'lucide-react'
import { useState } from 'react'
import SplitLayout from '../components/layout/SplitLayout'
import MapPlaceholder from '../components/map/MapPlaceholder'
import MapHint from '../components/map/MapHint'
import MissionPin from '../components/map/MissionPin'
import PinWithCard from '../components/map/PinWithCard'
import PanelHeader, { PencilButton } from '../components/mission/PanelHeader'
import VisibilityToggle from '../components/mission/VisibilityToggle'
import MissionRow from '../components/mission/MissionRow'
import Button from '../components/ui/Button'
import FieldLabel from '../components/ui/FieldLabel'
import { useToast } from '../components/ui/ToastContext'
import { MOCK_DRAFT, MOCK_MISSIONS } from '../data/mockMissions'
import type { Visibility } from '../types/mission'

export default function MissioniPage() {
  const [visibility, setVisibility] = useState<Visibility>('private')
  const toast = useToast()
  const mine = MOCK_MISSIONS.filter((m) => m.id !== 'draft')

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

      <div className="mt-5 rounded-sm border border-dashed border-line p-4 text-sm text-muted">
        Il modulo di creazione (dove, missione, categoria, ricompensa) arriva in Fase 4. Qui sotto e sulla mappa vedi i componenti con dati di esempio.
      </div>

      <div className="mt-6">
        <FieldLabel>Le mie missioni (esempio)</FieldLabel>
        <div className="flex flex-col gap-2">
          {mine.map((m) => (
            <MissionRow key={m.id} mission={m} onClick={() => toast(`«${m.title}»: apertura sulla mappa in Fase 4`)} />
          ))}
        </div>
      </div>
    </>
  )

  const map = (
    <MapPlaceholder>
      <MapHint text="Tocca la mappa per mettere il pin" />
      <PinWithCard mission={MOCK_DRAFT} tag="Nuova missione" preview distance="1,1 km" x={10} y={42} />
      <div className="absolute left-[62%] top-[78%] hidden sm:block">
        <MissionPin category="casa" status="completed" />
      </div>
      <div className="absolute left-[80%] top-[24%] hidden sm:block">
        <MissionPin category="cibo" status="failed" />
      </div>
    </MapPlaceholder>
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
