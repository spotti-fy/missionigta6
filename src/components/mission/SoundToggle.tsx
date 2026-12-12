import { Volume2, VolumeX } from 'lucide-react'

interface Props {
  on: boolean
  onChange: (v: boolean) => void
}

/** Suono degli overlay (spento di default). */
export default function SoundToggle({ on, onChange }: Props) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
    >
      {on ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}
      Suono {on ? 'attivo' : 'spento'}
    </button>
  )
}
