import type { Mission } from '../../types/mission'
import MissionCard from '../mission/MissionCard'
import MissionPin from './MissionPin'

interface Props {
  mission: Mission
  distance?: string
  tag?: string
  preview?: boolean
}

/** Offset per allineare la punta del pin alla coordinata (pin largo 72px, punta a 52px dall'alto). */
export const PIN_OFFSET: [number, number] = [-36, -52]

/** Pin attivo con la MissionCard affiancata (popup). */
export default function PinWithCard({ mission, distance, tag, preview }: Props) {
  return (
    <div className="flex items-start gap-1">
      <MissionPin category={mission.category} status={mission.status} active distance={distance} />
      <MissionCard mission={mission} variant="map" tag={tag} preview={preview} className="animate-pop-in mt-2" />
    </div>
  )
}
