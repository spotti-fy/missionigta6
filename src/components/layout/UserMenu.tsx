import { Heart, LogOut, UserPen, UserPlus } from 'lucide-react'
import type { ReactNode } from 'react'
import type { SavedAccount } from '../../lib/savedAccounts'
import SenderBadge from '../mission/SenderBadge'

export type UserMenuAction = { type: 'nickname' | 'rewards' | 'logout' | 'add' } | { type: 'switch'; userId: string }

interface Props {
  others: SavedAccount[]
  onSelect: (action: UserMenuAction) => void
}

function Item({ icon, children, onClick }: { icon: ReactNode; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[0.95rem] text-ink hover:bg-navy-700 hover:text-pink-light"
    >
      {icon}
      <span className="min-w-0 truncate">{children}</span>
    </button>
  )
}

export default function UserMenu({ others, onSelect }: Props) {
  return (
    <div
      role="menu"
      className="animate-pop-in absolute right-0 top-[calc(100%+6px)] z-40 w-60 rounded-sm border border-line bg-navy-800 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
    >
      {others.length > 0 && (
        <>
          <p className="px-3.5 pb-1 pt-1.5 text-[11px] uppercase tracking-[0.08em] text-muted">Cambia profilo</p>
          {others.map((a) => {
            const name = a.nickname || a.email.split('@')[0] || 'Profilo'
            return (
              <Item key={a.userId} icon={<SenderBadge name={name} size="sm" />} onClick={() => onSelect({ type: 'switch', userId: a.userId })}>
                Passa a {name}
              </Item>
            )
          })}
        </>
      )}
      <Item icon={<UserPlus size={16} aria-hidden />} onClick={() => onSelect({ type: 'add' })}>
        Aggiungi profilo
      </Item>
      <div className="my-1 border-t border-line" />
      <Item icon={<UserPen size={16} aria-hidden />} onClick={() => onSelect({ type: 'nickname' })}>
        Modifica nickname
      </Item>
      <Item icon={<Heart size={16} aria-hidden />} onClick={() => onSelect({ type: 'rewards' })}>
        Le mie ricompense
      </Item>
      <div className="my-1 border-t border-line" />
      <Item icon={<LogOut size={16} aria-hidden />} onClick={() => onSelect({ type: 'logout' })}>
        Esci da questo profilo
      </Item>
    </div>
  )
}
