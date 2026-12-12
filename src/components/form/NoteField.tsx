import FieldLabel from '../ui/FieldLabel'

interface Props {
  value: string
  onChange: (v: string) => void
  maxLength: number
}

/** Dettagli opzionali della missione (max 160). */
export default function NoteField({ value, onChange, maxLength }: Props) {
  return (
    <div className="animate-pop-in">
      <div className="flex items-baseline justify-between">
        <FieldLabel htmlFor="dettagli">Dettagli</FieldLabel>
        <span className="text-[11px] text-muted">
          {value.length}/{maxLength}
        </span>
      </div>
      <textarea
        id="dettagli"
        rows={3}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        placeholder="es. Vai al punto di ritiro e prendilo senza fare storie"
        className="w-full resize-none rounded-sm border border-line bg-navy-700 px-3 py-2.5 text-ink placeholder:text-muted/80 focus:border-pink focus:outline-none md:text-[15px]"
      />
    </div>
  )
}
