import { Heart } from 'lucide-react'
import type { Reward } from '../../types/mission'

interface Props {
  count: Reward
  size?: number
  withPlus?: boolean
  className?: string
}

/** "+♥♥♥" in rosa */
export default function Hearts({ count, size = 16, withPlus = true, className = '' }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-pink ${className}`}
      aria-label={`${count} ${count === 1 ? 'cuore' : 'cuori'}`}
    >
      {withPlus && (
        <span className="font-display font-extrabold leading-none" style={{ fontSize: size * 1.1 }}>
          +
        </span>
      )}
      {Array.from({ length: count }, (_, i) => (
        <Heart key={i} size={size} fill="currentColor" strokeWidth={0} aria-hidden />
      ))}
    </span>
  )
}
