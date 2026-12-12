import { Check } from 'lucide-react'
import { useState } from 'react'

interface Props {
  value: string
  onSave: (v: string) => void
  onClose: () => void
}

/** Modifica del nome mittente mostrato sulla card (matita nell'header). */
export default function SenderNameEditor({ value, onSave, onClose }: Props) {
  const [v, setV] = useState(value)
  return (
    <form
      className="animate-pop-in mt-3 flex items-end gap-2 rounded-sm border border-line bg-navy-900/40 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(v.trim().slice(0, 20))
        onClose()
      }}
    >
      <div className="min-w-0 flex-1">
        <label htmlFor="mittente" className="field-label mb-1.5 block">
          Nome mittente sulla card
        </label>
        <input
          id="mittente"
          autoFocus
          value={v}
          maxLength={20}
          onChange={(e) => setV(e.target.value)}
          placeholder="Il tuo nickname"
          className="h-11 w-full rounded-sm border border-line bg-navy-700 px-3 text-ink placeholder:text-muted/80 focus:border-pink focus:outline-none md:text-[15px]"
        />
      </div>
      <button type="submit" aria-label="Salva nome mittente" className="flex h-11 w-11 items-center justify-center rounded-sm bg-pink text-navy-900">
        <Check size={18} aria-hidden />
      </button>
    </form>
  )
}
