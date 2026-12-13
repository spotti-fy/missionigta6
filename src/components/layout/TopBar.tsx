import { Camera, Globe } from 'lucide-react'
import TabLink from './TabLink'
import { FEATURES } from '../../config/features'
import UserChip from './UserChip'

interface Props {
  globalCount: number | null
}

/** Top bar navy full width: tab centrate + chip utente a destra (§2). */
export default function TopBar({ globalCount }: Props) {
  return (
    <header className="relative z-30 flex h-[var(--topbar-h)] shrink-0 items-center border-b border-line bg-navy-900 px-2 sm:px-4">
      <nav className="flex h-full min-w-0 flex-1 items-center justify-start gap-1 sm:justify-center sm:gap-4" aria-label="Sezioni">
        <TabLink to="/" end>
          Missioni
        </TabLink>
        {FEATURES.globale && (
          <TabLink to="/globale" icon={<Globe size={16} className="sm:size-5" aria-hidden />}>
            Globale{globalCount !== null && ` (${globalCount})`}
          </TabLink>
        )}
        <TabLink to="/fotocamera" icon={<Camera size={16} className="sm:size-5" aria-hidden />}>
          Fotocamera
        </TabLink>
      </nav>
      <div className="shrink-0 sm:absolute sm:right-4">
        <UserChip />
      </div>
    </header>
  )
}
