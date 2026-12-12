import type { ReactNode } from 'react'
import type { Mission } from '../../types/mission'
import { getCategory } from '../../lib/categories'
import { STATUS_LABEL } from '../../lib/missionText'
import Hearts from './Hearts'

interface Props {
  mission: Mission
  onClick?: () => void
  active?: boolean
  /** Azioni a destra (modifica, elimina…) */
  actions?: ReactNode
  /** Seconda riga (default: luogo) */
  subtitle?: string
}

const STATUS_COLOR = {
  open: 'text-muted',
  accepted: 'text-pink',
  completed: 'text-gold',
  failed: 'text-red',
}

/** Riga lista missioni: icona categoria, titolo, luogo, cuori, stato. */
export default function MissionRow({ mission, onClick, active, actions, subtitle }: Props) {
  const Icon = getCategory(mission.category).icon
  return (
    <div className={`flex items-stretch rounded-sm border bg-navy-700 ${active ? 'border-pink' : 'border-line hover:border-pink/60'}`}>
      <button type="button" onClick={onClick} className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-navy-900 text-pink">
          <Icon size={18} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-lg font-bold uppercase leading-tight tracking-[0.02em]">{mission.title}</span>
          <span className="block truncate text-xs text-muted">{subtitle ?? mission.placeName}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-0.5">
          <Hearts count={mission.reward} size={11} withPlus={false} />
          <span className={`font-display text-xs font-bold uppercase tracking-[0.06em] ${STATUS_COLOR[mission.status]}`}>
            {STATUS_LABEL[mission.status]}
          </span>
        </span>
      </button>
      {actions && <div className="flex shrink-0 items-center border-l border-line">{actions}</div>}
    </div>
  )
}
