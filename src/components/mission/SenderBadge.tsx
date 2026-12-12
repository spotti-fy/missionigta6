import { initialOf } from '../../lib/missionText'

interface Props {
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const SIZES = {
  sm: 'h-7 w-7 text-lg',
  md: 'h-9 w-9 text-2xl',
  lg: 'h-12 w-12 text-3xl',
  xl: 'h-16 w-16 text-5xl',
}

/** Quadrato rosa con l'iniziale del mittente (lettera navy). */
export default function SenderBadge({ name, size = 'md' }: Props) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-sm bg-pink font-display font-extrabold leading-none text-navy-900 ${SIZES[size]}`}
      aria-hidden
    >
      {initialOf(name)}
    </span>
  )
}
