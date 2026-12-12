import { Pencil, Share2, Trash2 } from 'lucide-react'
import { useState } from 'react'

interface Props {
  onShare: () => void
  /** Solo per missioni ancora aperte */
  onEdit?: () => void
  onDelete?: () => void
}

/** Condividi link, modifica, elimina (con conferma inline). */
export default function RowActions({ onShare, onEdit, onDelete }: Props) {
  const [confirm, setConfirm] = useState(false)
  const btn = 'flex h-full w-10 items-center justify-center text-muted hover:text-pink-light'
  if (confirm && onDelete) {
    return (
      <div className="flex h-full items-center gap-1 px-2">
        <button type="button" onClick={onDelete} className="rounded-sm bg-red px-2 py-1 font-display text-xs font-bold uppercase tracking-[0.06em] text-white">
          Elimina
        </button>
        <button type="button" onClick={() => setConfirm(false)} className="px-1.5 py-1 font-display text-xs font-bold uppercase tracking-[0.06em] text-muted hover:text-ink">
          No
        </button>
      </div>
    )
  }
  return (
    <>
      <button type="button" aria-label="Condividi link" onClick={onShare} className={btn}>
        <Share2 size={16} aria-hidden />
      </button>
      {onEdit && (
        <button type="button" aria-label="Modifica missione" onClick={onEdit} className={btn}>
          <Pencil size={16} aria-hidden />
        </button>
      )}
      {onDelete && (
        <button type="button" aria-label="Elimina missione" onClick={() => setConfirm(true)} className={`${btn} hover:text-red`}>
          <Trash2 size={16} aria-hidden />
        </button>
      )}
    </>
  )
}
