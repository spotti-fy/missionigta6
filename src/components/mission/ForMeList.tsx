import { useNavigate } from 'react-router'
import type { Mission } from '../../types/mission'
import FieldLabel from '../ui/FieldLabel'
import MissionRow from './MissionRow'

interface Props {
  missions: Mission[]
  loading: boolean
}

/** "MISSIONI PER ME": assegnate al mio account; un clic apre la pagina della missione. */
export default function ForMeList({ missions, loading }: Props) {
  const navigate = useNavigate()
  const active = missions.filter((m) => m.status === 'open' || m.status === 'accepted')
  const done = missions.filter((m) => m.status === 'completed' || m.status === 'failed')

  return (
    <section className="mt-7" aria-label="Missioni per me">
      <FieldLabel>Missioni per me {active.length > 0 && <span className="text-pink">({active.length})</span>}</FieldLabel>
      {loading ? (
        <div className="skeleton h-[60px] rounded-sm" />
      ) : missions.length === 0 ? (
        <p className="rounded-sm border border-dashed border-line p-4 text-sm text-muted">Nessuna missione per te, per ora.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {[...active, ...done.slice(0, 5)].map((m) => (
            <MissionRow key={m.id} mission={m} onClick={() => navigate(`/m/${m.slug}`)} />
          ))}
        </div>
      )}
    </section>
  )
}
