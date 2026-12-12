import { CATEGORIES } from '../../lib/categories'
import type { CategoryId } from '../../types/mission'
import FieldLabel from '../ui/FieldLabel'

interface Props {
  value: CategoryId
  onChange: (c: CategoryId) => void
}

/** CATEGORIA: griglia 4×2 icona + etichetta; selezionata = rosa pieno con testo navy. */
export default function CategoryPicker({ value, onChange }: Props) {
  return (
    <div>
      <FieldLabel>Categoria</FieldLabel>
      <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Categoria">
        {CATEGORIES.map(({ id, label, icon: Icon }) => {
          const selected = id === value
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(id)}
              className={`flex h-[58px] min-w-0 flex-col items-center justify-center gap-1 rounded-sm border px-0.5 transition-colors ${
                selected ? 'border-pink bg-pink text-navy-900' : 'border-line bg-navy-700 text-ink hover:border-pink/60'
              }`}
            >
              <Icon size={18} aria-hidden />
              <span className={`max-w-full truncate text-[10.5px] leading-none tracking-[-0.01em] ${selected ? 'font-semibold' : ''}`}>{label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
