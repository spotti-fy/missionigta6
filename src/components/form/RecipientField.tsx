import { UserCheck, X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { searchProfiles, type PublicProfile } from '../../services/profileService'
import { isSupabaseConfigured } from '../../services/supabaseClient'
import FieldLabel from '../ui/FieldLabel'

interface Props {
  label: string
  forLabel: string
  assigneeId: string | null
  myId?: string
  maxLength: number
  onChange: (forLabel: string, assigneeId: string | null) => void
}

/**
 * Campo "PER": testo libero (es. "Lui") oppure un profilo registrato scelto dall'elenco.
 * Se scegli un profilo, la missione viene assegnata a quell'account.
 */
export default function RecipientField({ label, forLabel, assigneeId, myId, maxLength, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState<PublicProfile[]>([])
  const debounced = useDebouncedValue(forLabel, 250)
  const listId = useId()

  useEffect(() => {
    if (!open || assigneeId || !isSupabaseConfigured || debounced.trim().length < 1) {
      setResults([])
      return
    }
    let cancelled = false
    searchProfiles(debounced, myId)
      .then((r) => !cancelled && setResults(r))
      .catch(() => !cancelled && setResults([]))
    return () => {
      cancelled = true
    }
  }, [debounced, open, assigneeId, myId])

  return (
    <div className="relative min-w-0">
      <FieldLabel htmlFor="per">{label}</FieldLabel>
      <div className={`flex h-12 items-center rounded-sm border bg-navy-700 focus-within:border-pink ${assigneeId ? 'border-pink' : 'border-line'}`}>
        {assigneeId && <UserCheck size={15} className="ml-2.5 shrink-0 text-pink" aria-label="Profilo registrato" />}
        <input
          id="per"
          value={forLabel}
          maxLength={maxLength}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onChange={(e) => onChange(e.target.value.slice(0, maxLength), null)}
          className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-ink focus:outline-none md:text-[15px]"
        />
        {assigneeId && (
          <button type="button" aria-label="Togli il profilo" onClick={() => onChange('Lui', null)} className="mr-2 shrink-0 text-muted hover:text-ink">
            <X size={15} aria-hidden />
          </button>
        )}
      </div>
      {open && results.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="animate-pop-in absolute right-0 top-[calc(100%+4px)] z-30 w-60 rounded-sm border border-line bg-navy-800 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
        >
          <li className="px-3 pb-1 pt-1.5 text-[11px] text-muted">Assegna a un profilo registrato</li>
          {results.map((p) => (
            <li key={p.id} role="option" aria-selected={false}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(p.nickname, p.id)
                  setOpen(false)
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-navy-700"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-pink font-display text-sm font-extrabold text-navy-900">
                  {p.nickname[0]?.toUpperCase()}
                </span>
                <span className="truncate text-[0.95rem] text-ink">{p.nickname}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
