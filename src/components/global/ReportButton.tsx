import { Flag } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface Props {
  reported: boolean
  onReport: (reason: string) => void
}

const REASONS = ['Contenuto inappropriato', 'Spam o pubblicità', 'Dati personali di altri', 'Altro']

/** "Segnala": scegli il motivo dal menu. */
export default function ReportButton({ reported, onReport }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  return (
    <div ref={ref} className="relative h-full">
      <button
        type="button"
        aria-label={reported ? 'Già segnalata' : 'Segnala'}
        title={reported ? 'Già segnalata' : 'Segnala'}
        disabled={reported}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-full w-11 items-center justify-center ${reported ? 'text-red' : 'text-muted hover:text-red'}`}
      >
        <Flag size={16} fill={reported ? 'currentColor' : 'none'} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="animate-pop-in absolute right-0 top-[calc(100%+4px)] z-40 w-56 rounded-sm border border-line bg-navy-800 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
          <p className="px-3 pb-1 pt-1.5 font-display text-xs font-bold uppercase tracking-[0.08em] text-muted">Segnala perché…</p>
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onReport(r)
              }}
              className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-navy-700 hover:text-pink-light"
            >
              {r}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
