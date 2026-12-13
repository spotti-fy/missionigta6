import { Home, Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { HOME, getSavedPlace, saveSavedPlace, type SavedPlace } from '../../services/savedPlacesService'
import { distanceMeters } from '../../services/mapService'
import type { DraftPin } from '../../hooks/useMissionDraft'

interface Props {
  userId: string
  pin: DraftPin | null
  onPick: (p: SavedPlace) => void
  onToast: (msg: string, kind?: 'info' | 'error' | 'success') => void
}

/** Scelta rapida "Casa" sotto DOVE; si imposta una volta salvando il pin attuale. */
export default function HomePlace({ userId, pin, onPick, onToast }: Props) {
  const [home, setHome] = useState<SavedPlace | null | undefined>(undefined)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    getSavedPlace()
      .then((h) => alive && setHome(h))
      .catch(() => alive && setHome(null))
    return () => {
      alive = false
    }
  }, [userId])

  if (home === undefined) return null

  const canSave = pin && !pin.resolving && (!home || distanceMeters(home, pin) > 15)

  const save = async () => {
    if (!pin) return
    setBusy(true)
    try {
      const saved = await saveSavedPlace(userId, { label: HOME, placeName: name.trim() || pin.placeName, lat: pin.lat, lng: pin.lng })
      setHome(saved)
      setEditing(false)
      onPick(saved)
      onToast('Casa salvata', 'success')
    } catch (e) {
      onToast(`Casa non salvata: ${(e as Error).message}`, 'error')
    } finally {
      setBusy(false)
    }
  }

  if (editing && pin) {
    return (
      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <input
          aria-label="Indirizzo di casa"
          value={name}
          maxLength={200}
          onChange={(e) => setName(e.target.value)}
          className="h-11 min-w-0 flex-1 rounded-sm border border-line bg-navy-700 px-2.5 text-ink focus:border-pink focus:outline-none"
          autoFocus
        />
        <button type="submit" disabled={busy} className="h-11 shrink-0 rounded-sm bg-pink px-3 font-display text-base font-bold uppercase text-navy-900">
          Salva
        </button>
        <button type="button" onClick={() => setEditing(false)} className="h-11 shrink-0 px-2 text-sm text-muted hover:text-ink">
          Annulla
        </button>
      </form>
    )
  }

  const startEdit = () => {
    setName(pin?.placeName ?? '')
    setEditing(true)
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {home && (
        <button
          type="button"
          onClick={() => onPick(home)}
          className="inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-sm border border-pink bg-pink/10 px-2.5 text-sm text-ink hover:bg-pink/20"
        >
          <Home size={15} className="shrink-0 text-pink" aria-hidden />
          <span className="font-display font-bold uppercase tracking-[0.05em] text-pink">Casa</span>
          <span className="truncate text-muted">{home.placeName}</span>
        </button>
      )}
      {canSave && (
        <button type="button" onClick={startEdit} className="inline-flex min-h-9 items-center gap-1.5 px-1 text-sm text-muted hover:text-pink">
          {home ? <Pencil size={13} aria-hidden /> : <Home size={14} aria-hidden />}
          {home ? 'Usa il pin come nuova Casa' : 'Salva questo punto come Casa'}
        </button>
      )}
      {!home && !pin && <p className="text-xs text-muted">Metti il pin su casa tua: potrai salvarla come Casa e sceglierla con un tocco.</p>}
    </div>
  )
}
