import { ChevronDown, List, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface Props {
  title: string
  onNew: () => void
  onMine: () => void
}

/** Titolo "NUOVA MISSIONE ▾" con menu: nuova missione / le mie missioni. */
export default function NewMissionMenu({ title, onNew, onMine }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const item = 'flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[0.95rem] text-ink hover:bg-navy-700 hover:text-pink-light'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 whitespace-nowrap text-left font-display text-[1.65rem] font-extrabold uppercase leading-none tracking-[0.02em] text-ink sm:text-[1.9rem]"
      >
        {title}
        <ChevronDown size={22} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="animate-pop-in absolute left-0 top-[calc(100%+6px)] z-40 w-56 rounded-sm border border-line bg-navy-800 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
          <button type="button" role="menuitem" className={item} onClick={() => (setOpen(false), onNew())}>
            <Plus size={16} aria-hidden /> Nuova missione
          </button>
          <button type="button" role="menuitem" className={item} onClick={() => (setOpen(false), onMine())}>
            <List size={16} aria-hidden /> Le mie missioni
          </button>
        </div>
      )}
    </div>
  )
}
