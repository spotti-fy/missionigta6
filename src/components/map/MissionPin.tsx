import { Heart } from 'lucide-react'
import type { CategoryId, MissionStatus } from '../../types/mission'
import { getCategory } from '../../lib/categories'

interface Props {
  category: CategoryId
  status?: MissionStatus
  active?: boolean
  /** Testo sotto il pin, es. "1,1 km" */
  distance?: string
}

/**
 * Pin missione (§3): goccia navy con bordo bianco, icona categoria rosa,
 * badge cuore rosa, anello tratteggiato rotante se attivo.
 * Completata = grigio, fallita = rosso. Riusato come marker HTML in Fase 2.
 */
export default function MissionPin({ category, status = 'open', active = false, distance }: Props) {
  const Icon = getCategory(category).icon
  const fill = status === 'completed' ? '#6b7088' : status === 'failed' ? '#7a2430' : 'var(--navy-900)'
  const iconColor = status === 'completed' ? '#d7d9e4' : status === 'failed' ? '#ffb3b5' : 'var(--pink)'

  return (
    <div className="pointer-events-none relative flex w-[72px] flex-col items-center select-none">
      <div className="relative h-[64px] w-[64px]">
        {active && (
          <svg className="animate-spin-slow absolute inset-0" viewBox="0 0 64 64" aria-hidden>
            <circle cx="32" cy="27" r="26" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="22 10" strokeLinecap="round" />
          </svg>
        )}
        <svg className="absolute left-1/2 top-[8px] -translate-x-1/2 drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]" width="36" height="46" viewBox="0 0 36 46" aria-hidden>
          <path d="M18 44C18 44 3 27.5 3 17.5a15 15 0 0 1 30 0C33 27.5 18 44 18 44Z" fill={fill} stroke="#fff" strokeWidth="2.5" />
        </svg>
        <Icon className="absolute left-1/2 top-[17px] -translate-x-1/2" size={18} color={iconColor} strokeWidth={2.4} aria-hidden />
        {status !== 'completed' && status !== 'failed' && (
          <span className="absolute right-[10px] top-[4px] flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-white bg-pink">
            <Heart size={9} fill="#fff" strokeWidth={0} aria-hidden />
          </span>
        )}
      </div>
      {distance && <span className="hud-outline -mt-0.5 font-display text-[1.05rem] font-extrabold leading-none">{distance}</span>}
    </div>
  )
}
