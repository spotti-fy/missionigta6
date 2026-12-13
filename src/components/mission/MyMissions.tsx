import { forwardRef, useState } from 'react'
import { Link } from 'react-router'
import type { Mission } from '../../types/mission'
import FieldLabel from '../ui/FieldLabel'
import MissionRow from './MissionRow'
import RowActions from './RowActions'

type Tab = 'attive' | 'compiute' | 'fallite'

interface Props {
  missions: Mission[]
  loading: boolean
  loggedIn: boolean
  activeId: string | null
  editingId: string | null
  onOpen: (m: Mission) => void
  onEdit: (m: Mission) => void
  onDelete: (m: Mission) => void
  onShare: (m: Mission) => void
}

const TABS: { id: Tab; label: string; empty: string }[] = [
  { id: 'attive', label: 'Attive', empty: 'Nessuna missione attiva — crea la prima: scegli un obiettivo, una ricompensa e un punto sulla mappa' },
  { id: 'compiute', label: 'Compiute', empty: 'Nessuna missione compiuta per ora.' },
  { id: 'fallite', label: 'Fallite', empty: 'Nessuna missione fallita. Ottimo lavoro!' },
]

function inTab(m: Mission, tab: Tab) {
  if (tab === 'attive') return m.status === 'open' || m.status === 'accepted'
  if (tab === 'compiute') return m.status === 'completed'
  return m.status === 'failed'
}

/** "LE MIE MISSIONI": tab Attive / Compiute / Fallite. */
const MyMissions = forwardRef<HTMLDivElement, Props>(function MyMissions(
  { missions, loading, loggedIn, activeId, editingId, onOpen, onEdit, onDelete, onShare },
  ref,
) {
  const [tab, setTab] = useState<Tab>('attive')
  const list = missions.filter((m) => inTab(m, tab))
  const current = TABS.find((t) => t.id === tab)!

  return (
    <section ref={ref} className="mt-7 scroll-mt-4" aria-label="Le mie missioni">
      <FieldLabel>Le mie missioni</FieldLabel>
      {!loggedIn ? (
        <p className="rounded-sm border border-dashed border-line p-4 text-sm text-muted">
          <Link to="/accedi?next=/" className="text-pink hover:text-pink-light">
            Accedi
          </Link>{' '}
          per vedere e gestire le tue missioni.
        </p>
      ) : (
        <>
          <div className="mb-3 grid grid-cols-3 border-b border-line" role="tablist">
            {TABS.map((t) => {
              const n = missions.filter((m) => inTab(m, t.id)).length
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative pb-2 font-display text-base font-bold uppercase tracking-[0.06em] ${
                    tab === t.id ? 'text-pink after:absolute after:inset-x-3 after:-bottom-px after:h-[3px] after:bg-pink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t.label} {n > 0 && <span className="text-xs">({n})</span>}
                </button>
              )
            })}
          </div>
          {loading ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-[60px] rounded-sm" />
              ))}
            </div>
          ) : list.length === 0 ? (
            <p className="rounded-sm border border-dashed border-line p-4 text-sm text-muted">{current.empty}</p>
          ) : (
            <div className="flex flex-col gap-2">
              {list.map((m) => (
                <MissionRow
                  key={m.id}
                  mission={m}
                  active={activeId === m.id || editingId === m.id}
                  onClick={() => onOpen(m)}
                  actions={
                    <RowActions
                      onShare={() => onShare(m)}
                      onEdit={m.status === 'open' || m.status === 'accepted' ? () => onEdit(m) : undefined}
                      onDelete={m.status === 'open' ? () => onDelete(m) : undefined}
                    />
                  }
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
})

export default MyMissions
