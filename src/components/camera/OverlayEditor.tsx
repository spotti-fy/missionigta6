import { X } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { Reward } from '../../types/mission'
import { NOTE_MAX, TITLE_MAX } from '../../services/missionService'
import RewardPicker from '../form/RewardPicker'
import Button from '../ui/Button'

export interface OverlayText {
  title: string
  note: string
  placeName: string
  reward: Reward
}

interface Props {
  value: OverlayText
  onSave: (v: OverlayText) => void
  onClose: () => void
}

const input =
  'mt-1 w-full rounded-sm border border-line bg-navy-900 px-3 py-2 text-base text-ink placeholder:text-muted focus:border-pink focus:outline-none'

/** MODIFICA: cambia il testo della card solo per la foto (la missione salvata non cambia). */
export default function OverlayEditor({ value, onSave, onClose }: Props) {
  const [v, setV] = useState(value)
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="overlay-edit-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault()
          onSave({ ...v, title: v.title.trim() || value.title })
        }}
        className="animate-pop-in relative w-full max-w-md rounded-t-sm border border-line border-t-[3px] border-t-pink bg-navy-800 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink sm:rounded-sm"
      >
        <button type="button" aria-label="Chiudi" onClick={onClose} className="absolute right-3 top-3 text-muted hover:text-ink">
          <X size={18} aria-hidden />
        </button>
        <h2 id="overlay-edit-title" className="font-display text-3xl font-extrabold uppercase leading-none">
          Modifica card
        </h2>
        <p className="mt-1 text-sm text-muted">Vale solo per questa foto.</p>
        <label className="mt-4 block">
          <span className="field-label">Titolo</span>
          <input className={input} value={v.title} maxLength={TITLE_MAX} onChange={(e) => setV({ ...v, title: e.target.value })} autoFocus />
        </label>
        <label className="mt-3 block">
          <span className="field-label">Nota</span>
          <textarea className={`${input} resize-none`} rows={2} value={v.note} maxLength={NOTE_MAX} onChange={(e) => setV({ ...v, note: e.target.value })} />
        </label>
        <label className="mt-3 block">
          <span className="field-label">Luogo</span>
          <input className={input} value={v.placeName} maxLength={80} onChange={(e) => setV({ ...v, placeName: e.target.value })} />
        </label>
        <div className="mt-3">
          <span className="field-label">Ricompensa</span>
          <div className="mt-1">
            <RewardPicker value={v.reward} onChange={(reward) => setV({ ...v, reward })} />
          </div>
        </div>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" onClick={onClose}>
            Annulla
          </Button>
          <Button block type="submit">
            Applica
          </Button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
