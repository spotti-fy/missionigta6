import { ChevronDown, Pencil } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  title: string
  subtitle?: string
  right?: ReactNode
  withChevron?: boolean
  onTitleClick?: () => void
}

/** Header pannello: titolo condensed grande + sottotitolo, azioni a destra. */
export default function PanelHeader({ title, subtitle, right, withChevron, onTitleClick }: Props) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div className="min-w-0">
        <button
          type="button"
          onClick={onTitleClick}
          disabled={!onTitleClick}
          className="flex items-center gap-1 whitespace-nowrap text-left font-display text-[1.65rem] sm:text-[1.9rem] font-extrabold uppercase leading-none tracking-[0.02em] text-ink disabled:cursor-default"
        >
          {title}
          {withChevron && <ChevronDown size={22} className="text-muted" aria-hidden />}
        </button>
        {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </div>
  )
}

export function PencilButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-sm text-muted hover:text-pink-light">
      <Pencil size={18} aria-hidden />
    </button>
  )
}
