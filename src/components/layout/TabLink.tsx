import { NavLink } from 'react-router'
import type { ReactNode } from 'react'

interface Props {
  to: string
  icon?: ReactNode
  children: ReactNode
  end?: boolean
}

/** Tab della top bar: attiva = testo rosa + sottolineatura rosa. */
export default function TabLink({ to, icon, children, end }: Props) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `relative flex h-full items-center gap-1 whitespace-nowrap px-1 font-display text-[0.95rem] font-bold uppercase tracking-[0.05em] transition-colors sm:gap-1.5 sm:px-2 sm:text-xl ${
          isActive
            ? 'text-pink after:absolute after:inset-x-1 after:bottom-2.5 after:h-[3px] after:bg-pink sm:after:inset-x-2'
            : 'text-ink hover:text-pink-light'
        }`
      }
    >
      {icon && <span className="hidden min-[400px]:inline-flex">{icon}</span>}
      {children}
    </NavLink>
  )
}
