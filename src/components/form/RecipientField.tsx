import { ChevronDown, UserCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { listProfiles, type PublicProfile } from '../../services/profileService'
import { isSupabaseConfigured } from '../../services/supabaseClient'
import FieldLabel from '../ui/FieldLabel'

interface Props {
  label: string
  forLabel: string
  assigneeId: string | null
  myId?: string
  maxLength: number
  /** Missione già accettata: destinatario non modificabile */
  disabled?: boolean
  onChange: (forLabel: string, assigneeId: string | null) => void
}

const NONE = '__none__'

/**
 * Campo "PER": solo menu a tendina con i profili registrati (niente testo libero, richiesta
 * dell'utente). La missione viene assegnata a quell'account e gli arriva un'email.
 * Con un solo altro profilo (app per due) viene preselezionato.
 */
export default function RecipientField({ label, forLabel, assigneeId, myId, maxLength, disabled, onChange }: Props) {
  const [profiles, setProfiles] = useState<PublicProfile[]>([])
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    if (!isSupabaseConfigured || !myId) return
    let cancelled = false
    listProfiles(myId)
      .then((r) => !cancelled && setProfiles(Array.isArray(r) ? r : []))
      .catch(() => !cancelled && setProfiles([]))
    return () => {
      cancelled = true
    }
  }, [myId])

  useEffect(() => {
    if (!assigneeId && profiles.length > 0) onChangeRef.current(profiles[0].nickname.slice(0, maxLength), profiles[0].id)
  }, [profiles, assigneeId, maxLength])

  // un profilo scelto prima ma non più in elenco resta selezionabile
  const options = assigneeId && !profiles.some((p) => p.id === assigneeId) ? [{ id: assigneeId, nickname: forLabel }, ...profiles] : profiles

  return (
    <div className="min-w-0">
      <FieldLabel htmlFor="per">{label}</FieldLabel>
      <div className={`relative flex h-12 items-center rounded-sm border bg-navy-700 focus-within:border-pink ${assigneeId ? 'border-pink' : 'border-line'}`}>
        {assigneeId && <UserCheck size={15} className="pointer-events-none absolute left-2.5 text-pink" aria-hidden />}
        <select
          id="per"
          disabled={disabled}
          value={assigneeId ?? NONE}
          onChange={(e) => {
            const p = options.find((o) => o.id === e.target.value)
            if (p) onChange(p.nickname.slice(0, maxLength), p.id)
          }}
          className={`h-full w-full min-w-0 appearance-none bg-transparent pr-8 text-ink focus:outline-none disabled:opacity-70 ${assigneeId ? 'pl-8' : 'pl-2.5'}`}
        >
          {!assigneeId && (
            <option value={NONE} disabled>
              {profiles.length ? 'Scegli un profilo' : 'Nessun altro profilo registrato'}
            </option>
          )}
          {options.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nickname}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-2.5 text-muted" aria-hidden />
      </div>
      {assigneeId && (
        <p className="mt-1 text-xs text-muted">{disabled ? 'Missione già accettata: il destinatario non si cambia.' : 'Gli arriva nel suo account e via email.'}</p>
      )}
    </div>
  )
}
