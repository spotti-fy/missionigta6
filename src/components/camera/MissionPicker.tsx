import { ChevronDown } from 'lucide-react'
import type { Mission } from '../../types/mission'

export const CUSTOM = 'custom'

interface Props {
  value: string
  mine: Mission[]
  forMe: Mission[]
  /** Missione aperta da link (?missione=) che non è nelle liste */
  extra?: Mission | null
  onChange: (value: string) => void
}

/** Scelta della missione da mettere nella foto, oppure "Missione personalizzata". */
export default function MissionPicker({ value, mine, forMe, extra, onChange }: Props) {
  const label = (m: Mission) => `${m.title} · ${m.forLabel}`
  return (
    <label className="relative block w-full max-w-md">
      <span className="sr-only">Missione nella foto</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full appearance-none rounded-sm border border-line bg-navy-800 py-2 pl-3 pr-10 font-display text-lg font-bold uppercase tracking-[0.04em] text-ink focus:border-pink focus:outline-none"
      >
        <option value={CUSTOM}>Missione personalizzata</option>
        {extra && <option value={extra.slug}>{label(extra)}</option>}
        {forMe.length > 0 && (
          <optgroup label="Missioni per me">
            {forMe.map((m) => (
              <option key={m.id} value={m.slug}>
                {label(m)}
              </option>
            ))}
          </optgroup>
        )}
        {mine.length > 0 && (
          <optgroup label="Le mie missioni">
            {mine.map((m) => (
              <option key={m.id} value={m.slug}>
                {label(m)}
              </option>
            ))}
          </optgroup>
        )}
      </select>
      <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
    </label>
  )
}
