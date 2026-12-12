import { Globe, Lock } from 'lucide-react'
import type { Visibility } from '../../types/mission'

interface Props {
  value: Visibility
  onChange: (v: Visibility) => void
}

/** Toggle "🔒 PRIVATA" / "🌐 PUBBLICA" */
export default function VisibilityToggle({ value, onChange }: Props) {
  const isPublic = value === 'public'
  return (
    <button
      type="button"
      onClick={() => onChange(isPublic ? 'private' : 'public')}
      aria-pressed={isPublic}
      className={`inline-flex h-9 items-center gap-1.5 rounded-sm border px-3 font-display text-[0.95rem] font-bold uppercase tracking-[0.06em] transition-colors ${
        isPublic ? 'border-pink text-pink' : 'border-line text-ink hover:border-muted'
      }`}
    >
      {isPublic ? <Globe size={15} aria-hidden /> : <Lock size={15} aria-hidden />}
      {isPublic ? 'Pubblica' : 'Privata'}
    </button>
  )
}
