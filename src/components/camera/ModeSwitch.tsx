import type { CameraMode } from '../../services/cameraService'

const MODES: { id: CameraMode; label: string; dot: string; active: string }[] = [
  { id: 'passed', label: 'Missione compiuta', dot: 'text-gold', active: 'bg-gold text-navy-900' },
  { id: 'wasted', label: 'Wasted', dot: 'text-red', active: 'bg-red text-white' },
  { id: 'custom', label: 'Missione personalizzata', dot: 'text-navy-900', active: 'bg-pink text-navy-900' },
]

/** Switch a tre: MISSIONE COMPIUTA (oro) · WASTED (rosso, grigio) · MISSIONE PERSONALIZZATA (rosa). */
export default function ModeSwitch({ value, onChange }: { value: CameraMode; onChange: (m: CameraMode) => void }) {
  return (
    <div className="grid w-full max-w-lg grid-cols-3 rounded-sm border border-line" role="radiogroup" aria-label="Modalità foto">
      {MODES.map((m) => {
        const on = m.id === value
        return (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(m.id)}
            className={`px-1.5 py-2 font-display text-[0.8rem] leading-tight font-bold uppercase tracking-[0.05em] transition-colors sm:px-4 sm:text-[0.95rem] ${
              on ? m.active : 'bg-navy-800 text-ink hover:bg-navy-700'
            }`}
          >
            <span className={on ? '' : m.dot}>◆</span> {m.label}
          </button>
        )
      })}
    </div>
  )
}
