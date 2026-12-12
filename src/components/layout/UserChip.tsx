import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import SenderBadge from '../mission/SenderBadge'
import UserMenu from './UserMenu'
import { useToast } from '../ui/ToastContext'

interface Props {
  nickname: string
}

/** Chip utente: quadrato rosa con iniziale + nickname + chevron → menu. */
export default function UserChip({ nickname }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const toast = useToast()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu utente ${nickname}`}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-sm border border-line bg-navy-800 p-1 pr-1 hover:border-pink sm:pr-2.5"
      >
        <SenderBadge name={nickname} size="sm" />
        <span className="hidden max-w-[140px] truncate text-sm font-medium text-ink sm:block">{nickname}</span>
        <ChevronDown size={16} className="hidden text-muted sm:block" aria-hidden />
      </button>
      {open && (
        <UserMenu
          onSelect={() => {
            setOpen(false)
            toast('Disponibile con il login (Fase 3)')
          }}
        />
      )}
    </div>
  )
}
