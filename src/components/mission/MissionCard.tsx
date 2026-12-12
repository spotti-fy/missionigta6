import { MapPin } from 'lucide-react'
import type { Mission, MissionCardVariant } from '../../types/mission'
import { getCategory } from '../../lib/categories'
import { STATUS_LABEL, appreciationText } from '../../lib/missionText'
import Hearts from './Hearts'
import SenderBadge from './SenderBadge'

interface Props {
  mission: Mission
  variant?: MissionCardVariant
  /** Tag rosa in alto a destra, es. "NUOVA MISSIONE" */
  tag?: string
  /** Mostra lo stato "Anteprima" (missione non ancora salvata) */
  preview?: boolean
  /** Testo di stato al posto di quello della missione (es. Fotocamera) */
  statusText?: string
  className?: string
}

const STYLES: Record<
  MissionCardVariant,
  { box: string; kicker: string; title: string; body: string; footer: string; heart: number; badge: 'md' | 'lg' | 'xl'; tag: string }
> = {
  map: {
    box: 'w-[min(300px,calc(100vw-110px))] p-3.5 shadow-[0_10px_30px_rgba(10,14,30,0.45)]',
    kicker: 'text-[0.72rem]',
    title: 'text-[1.6rem]',
    body: 'text-sm',
    footer: 'text-xs',
    heart: 14,
    badge: 'md',
    tag: 'text-[0.72rem] px-2 py-0.5',
  },
  large: {
    box: 'w-full p-5',
    kicker: 'text-sm',
    title: 'text-[2.2rem] sm:text-[2.6rem]',
    body: 'text-base',
    footer: 'text-sm',
    heart: 18,
    badge: 'lg',
    tag: 'text-sm px-2.5 py-1',
  },
  camera: {
    box: 'w-[min(460px,calc(100vw-32px))] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.5)]',
    kicker: 'text-sm',
    title: 'text-[2.1rem] sm:text-[3rem]',
    body: 'text-base sm:text-lg',
    footer: 'text-sm sm:text-base',
    heart: 20,
    badge: 'xl',
    tag: 'text-base px-3 py-1',
  },
}

/** Card missione (§5): componente unico riusato su mappa, pagina missione e fotocamera. */
export default function MissionCard({ mission, variant = 'map', tag, preview, statusText: statusOverride, className = '' }: Props) {
  const s = STYLES[variant]
  const category = getCategory(mission.category)
  const statusText = statusOverride ?? (preview ? 'Anteprima' : STATUS_LABEL[mission.status])

  return (
    <article
      className={`relative rounded-sm border border-line border-t-[3px] border-t-pink bg-navy-800 text-ink ${s.box} ${className}`}
      aria-label={`Missione: ${mission.title}`}
    >
      {tag && (
        <span className={`absolute right-2 top-0 bg-pink font-display font-extrabold uppercase tracking-wide text-navy-900 ${s.tag}`}>
          {tag}
        </span>
      )}

      <p className={`font-display font-bold uppercase tracking-[0.08em] text-pink ${s.kicker} ${tag ? 'pr-32' : ''}`}>
        {category.label}
      </p>

      <div className="mt-1.5 flex items-center gap-3">
        <SenderBadge name={mission.senderName} size={s.badge} />
        <h3 className={`min-w-0 break-words font-display font-extrabold uppercase leading-[0.95] tracking-[0.01em] ${s.title}`}>
          {mission.title || 'Nuova missione'}
        </h3>
      </div>

      <p className={`mt-2.5 flex flex-wrap items-center gap-x-2 ${s.body}`}>
        <Hearts count={mission.reward} size={s.heart} />
        <span>
          {mission.senderName} {appreciationText(mission.reward)}
        </span>
      </p>

      {mission.note && <p className={`mt-1.5 break-words text-ink/90 ${s.body}`}>{mission.note}</p>}

      <div className={`mt-3 flex items-center justify-between gap-3 border-t border-line pt-2.5 text-muted ${s.footer}`}>
        <span className="flex min-w-0 items-center gap-1.5">
          <MapPin size={variant === 'map' ? 14 : 16} className="shrink-0" aria-hidden />
          <span className="truncate">{mission.placeName || 'Nessun luogo'}</span>
        </span>
        <span className="shrink-0">{statusText}</span>
      </div>
    </article>
  )
}
