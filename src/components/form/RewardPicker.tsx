import { Heart } from 'lucide-react'
import type { Reward } from '../../types/mission'

interface Props {
  value: Reward
  onChange: (r: Reward) => void
}

/** RICOMPENSA: ♥ / ♥♥ / ♥♥♥, selezionata = rosa pieno. */
export default function RewardPicker({ value, onChange }: Props) {
  return (
    <div className="flex gap-1.5" role="radiogroup" aria-label="Ricompensa">
      {([1, 2, 3] as Reward[]).map((r) => {
        const selected = r === value
        return (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${r} ${r === 1 ? 'cuore' : 'cuori'}`}
            onClick={() => onChange(r)}
            className={`flex h-11 min-w-[58px] items-center justify-center gap-0.5 rounded-sm border px-3 transition-colors ${
              selected ? 'border-pink bg-pink text-navy-900' : 'border-line bg-navy-700 text-pink hover:border-pink/60'
            }`}
          >
            {Array.from({ length: r }, (_, i) => (
              <Heart key={i} size={14} fill="currentColor" strokeWidth={0} aria-hidden />
            ))}
          </button>
        )
      })}
    </div>
  )
}
