import { LocateFixed } from 'lucide-react'
import { CATEGORIES } from '../../lib/categories'
import type { CategoryId } from '../../types/mission'

interface Props {
  category: CategoryId | null
  onCategory: (c: CategoryId | null) => void
  nearMe: boolean
  onNearMe: (v: boolean) => void
}

const chip = (on: boolean) =>
  `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium transition-colors ${
    on ? 'border-pink bg-pink text-navy-900' : 'border-line bg-navy-700 text-ink hover:border-pink/60'
  }`

/** Chip filtro categoria + "Vicino a me" (5 km). Scorrono in orizzontale su mobile. */
export default function FilterChips({ category, onCategory, nearMe, onNearMe }: Props) {
  return (
    <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 desk:mx-0 desk:flex-wrap desk:overflow-visible desk:px-0">
      <button type="button" aria-pressed={nearMe} onClick={() => onNearMe(!nearMe)} className={chip(nearMe)}>
        <LocateFixed size={14} aria-hidden /> Vicino a me
      </button>
      <button type="button" aria-pressed={category === null} onClick={() => onCategory(null)} className={chip(category === null)}>
        Tutte
      </button>
      {CATEGORIES.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" aria-pressed={category === id} onClick={() => onCategory(category === id ? null : id)} className={chip(category === id)}>
          <Icon size={14} aria-hidden /> {label}
        </button>
      ))}
    </div>
  )
}
