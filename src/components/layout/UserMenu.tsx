import { Heart, LogOut, UserPen } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  onSelect: (action: 'nickname' | 'rewards' | 'logout') => void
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
      {children}
    </button>
  )
}

export default function UserMenu({ onSelect }: Props) {
  return (
    <div
      role="menu"
      className="animate-pop-in absolute right-0 top-[calc(100%+6px)] z-40 w-56 rounded-sm border border-line bg-navy-800 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
    >
      <Item icon={<UserPen size={16} aria-hidden />} onClick={() => onSelect('nickname')}>
        Modifica nickname
      </Item>
      <Item icon={<Heart size={16} aria-hidden />} onClick={() => onSelect('rewards')}>
        Le mie ricompense
      </Item>
      <div className="my-1 border-t border-line" />
      <Item icon={<LogOut size={16} aria-hidden />} onClick={() => onSelect('logout')}>
        Esci
      </Item>
    </div>
  )
}
