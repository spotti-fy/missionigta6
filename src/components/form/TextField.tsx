import FieldLabel from '../ui/FieldLabel'

interface Props {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  maxLength: number
  placeholder?: string
  showCounter?: boolean
}

/** Input testuale con label condensed e contatore opzionale. */
export default function TextField({ id, label, value, onChange, maxLength, placeholder, showCounter }: Props) {
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {showCounter && (
          <span className="text-[11px] text-muted">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      <input
        id={id}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        placeholder={placeholder}
        autoComplete="off"
        className="h-12 w-full rounded-sm border border-line bg-navy-700 px-3 text-ink placeholder:text-muted/80 focus:border-pink focus:outline-none md:text-[15px]"
      />
    </div>
  )
}
