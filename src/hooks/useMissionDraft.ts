import { useCallback, useEffect, useState } from 'react'
import type { CategoryId, Mission, Reward, Visibility } from '../types/mission'

export interface DraftPin {
  lat: number
  lng: number
  placeName: string
  resolving: boolean
}

export interface MissionDraft {
  title: string
  forLabel: string
  /** Profilo registrato scelto nel campo PER */
  assigneeId: string | null
  category: CategoryId
  reward: Reward
  note: string
  showNote: boolean
  visibility: Visibility
  pin: DraftPin | null
  /** id della missione in modifica, null = nuova */
  editingId: string | null
  /** In modifica una missione già accettata: il destinatario non si cambia */
  recipientLocked?: boolean
}

const KEY = 'missioni.draft'

export const EMPTY_DRAFT: MissionDraft = {
  title: '',
  forLabel: 'Lui',
  assigneeId: null,
  category: 'commissioni',
  reward: 1,
  note: '',
  showNote: false,
  visibility: 'private',
  pin: null,
  editingId: null,
}

function load(): MissionDraft {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...EMPTY_DRAFT, ...(JSON.parse(raw) as Partial<MissionDraft>) }
  } catch {
    /* ignora */
  }
  return EMPTY_DRAFT
}

/** Stato del form "Nuova missione", salvato in localStorage (sopravvive al login con magic link, anche se il link apre una nuova scheda). */
export function useMissionDraft() {
  const [draft, setDraft] = useState<MissionDraft>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...draft, pin: draft.pin && { ...draft.pin, resolving: false } }))
    } catch {
      /* ignora */
    }
  }, [draft])

  const update = useCallback((patch: Partial<MissionDraft>) => setDraft((d) => ({ ...d, ...patch })), [])
  const reset = useCallback(() => setDraft({ ...EMPTY_DRAFT }), [])
  const startEdit = useCallback(
    (m: Mission) =>
      setDraft({
        title: m.title,
        forLabel: m.forLabel,
        assigneeId: m.assigneeId ?? null,
        category: m.category,
        reward: m.reward,
        note: m.note ?? '',
        showNote: Boolean(m.note),
        visibility: m.visibility,
        pin: { lat: m.lat, lng: m.lng, placeName: m.placeName, resolving: false },
        editingId: m.id,
        recipientLocked: m.status !== 'open',
      }),
    [],
  )

  return { draft, setDraft, update, reset, startEdit }
}
