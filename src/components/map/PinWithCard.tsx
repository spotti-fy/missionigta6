import type { Mission } from '../../types/mission'
import MissionCard from '../mission/MissionCard'
import MissionPin from './MissionPin'

interface Props {
  mission: Mission
  distance?: string
  tag?: string
  preview?: boolean
  /** Posizione del pin nel contenitore, in percentuale */
  x: number
  y: number
}

/** Pin attivo con la MissionCard affiancata (popup). Solo per l'anteprima della Fase 1. */
export default function PinWithCard({ mission, distance, tag, preview, x, y }: Props) {
  return (
    <div className="absolute z-10 flex items-start gap-1" style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-36px, -56px)' }}>
      <MissionPin category={mission.category} status={mission.status} active distance={distance} />
      <MissionCard mission={mission} variant="map" tag={tag} preview={preview} className="mt-2" />
    </div>
  )
}
