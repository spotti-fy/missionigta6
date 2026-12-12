import { Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import NicknameForm from '../components/auth/NicknameForm'
import SenderBadge from '../components/mission/SenderBadge'
import StatTile from '../components/profile/StatTile'
import { useToast } from '../components/ui/ToastContext'
import { fetchMyStats, type ProfileStats } from '../services/profileService'

/** Profilo / Le mie ricompense (§9). */
export default function ProfilePage() {
  const { nickname } = useAuth()
  const [stats, setStats] = useState<ProfileStats | null>(null)
  const [params] = useSearchParams()
  const [editing, setEditing] = useState(params.get('modifica') === '1')
  const toast = useToast()

  useEffect(() => {
    fetchMyStats()
      .then(setStats)
      .catch(() => toast('Impossibile caricare le statistiche', 'error'))
  }, [toast])

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-xl px-4 py-6 sm:py-10">
        <div className="flex items-center gap-4">
          <SenderBadge name={nickname ?? '?'} size="xl" />
          <div className="min-w-0">
            <p className="field-label">Il tuo profilo</p>
            <h1 className="truncate font-display text-4xl font-extrabold uppercase leading-none">{nickname}</h1>
            <button type="button" onClick={() => setEditing((e) => !e)} className="mt-1 text-sm text-pink hover:text-pink-light">
              {editing ? 'Annulla' : 'Modifica nickname'}
            </button>
          </div>
        </div>

        {editing && (
          <div className="mt-5 rounded-sm border border-line bg-navy-800 p-4">
            <NicknameForm onDone={() => setEditing(false)} />
          </div>
        )}

        <h2 className="mt-8 flex items-center gap-2 font-display text-2xl font-extrabold uppercase">
          <Heart size={20} className="text-pink" fill="currentColor" strokeWidth={0} aria-hidden /> Le mie ricompense
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {stats ? (
            <>
              <StatTile label="Cuori guadagnati" value={<HeartValue n={stats.heartsEarned} />} accent="pink" />
              <StatTile label="Cuori dati" value={<HeartValue n={stats.heartsGiven} />} />
              <StatTile label="Missioni compiute" value={stats.completed} accent="gold" />
              <StatTile label="Missioni fallite" value={stats.failed} accent="red" />
            </>
          ) : (
            Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-[86px] rounded-sm" />)
          )}
        </div>
        <p className="mt-3 text-xs text-muted">
          Cuori guadagnati = somma delle ricompense delle missioni che hai compiuto. Cuori dati = ricompense delle tue missioni compiute da altri.
        </p>
      </div>
    </div>
  )
}

function HeartValue({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Heart size={26} className="text-pink" fill="currentColor" strokeWidth={0} aria-hidden />
      {n}
    </span>
  )
}
