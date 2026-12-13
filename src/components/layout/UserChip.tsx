import { ChevronDown, LogIn } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import { currentAppPath } from '../../lib/appUrl'
import SenderBadge from '../mission/SenderBadge'
import UserMenu from './UserMenu'
import { useToast } from '../ui/ToastContext'

/** Chip utente: quadrato rosa con iniziale + nickname + chevron → menu. Se non loggato: ACCEDI. */
export default function UserChip() {
  const { user, nickname, signOut, switchAccount, otherAccounts } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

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

  if (!user) {
    if (location.pathname === '/accedi') return null
    return (
      <Link
        to={`/accedi?next=${encodeURIComponent(currentAppPath(location))}`}
        aria-label="Accedi"
        className="flex h-9 items-center gap-1.5 rounded-sm border border-pink px-2.5 font-display text-[0.95rem] font-bold uppercase tracking-[0.06em] text-pink hover:bg-pink/10"
      >
        <LogIn size={16} aria-hidden />
        <span className="hidden sm:inline">Accedi</span>
      </Link>
    )
  }

  const name = nickname ?? 'Agente'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu utente ${name}`}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-sm border border-line bg-navy-800 p-1 pr-1 hover:border-pink sm:pr-2.5"
      >
        <SenderBadge name={name} size="sm" />
        <span className="hidden max-w-[140px] truncate text-sm font-medium text-ink sm:block">{name}</span>
        <ChevronDown size={16} className="hidden text-muted sm:block" aria-hidden />
      </button>
      {open && (
        <UserMenu
          others={otherAccounts}
          onSelect={async (action) => {
            setOpen(false)
            if (action.type === 'nickname') navigate('/profilo?modifica=1')
            else if (action.type === 'rewards') navigate('/profilo')
            else if (action.type === 'add') navigate(`/accedi?aggiungi=1&next=${encodeURIComponent(currentAppPath(location))}`)
            else if (action.type === 'switch') {
              try {
                await switchAccount(action.userId)
                const to = otherAccounts.find((a) => a.userId === action.userId)
                toast(`Ora sei ${to?.nickname ?? 'nell’altro profilo'}`, 'success')
              } catch (e) {
                toast((e as Error).message, 'error')
              }
            } else {
              navigate('/')
              await signOut()
              toast('Sei uscito')
            }
          }}
        />
      )}
    </div>
  )
}
