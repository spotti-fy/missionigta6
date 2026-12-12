import { Minus, Plus } from 'lucide-react'

interface Props {
  open: boolean
  onToggle: () => void
}

/** Bottone tratteggiato "+ NOTA" che mostra il campo Dettagli. */
export default function NoteButton({ open, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex h-11 items-center gap-1.5 rounded-sm border border-dashed border-pink px-3 font-display text-[0.95rem] font-bold uppercase tracking-[0.06em] text-pink hover:bg-pink/10"
    >
      {open ? <Minus size={15} aria-hidden /> : <Plus size={15} aria-hidden />}
      Nota
    </button>
  )
}
