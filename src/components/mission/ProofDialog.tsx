import { Camera, ImagePlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'
import Button from '../ui/Button'

interface Props {
  slug: string
  busy: boolean
  onConfirm: (file: File | null) => void
  onClose: () => void
  /** Foto già pronta (scatto della Fotocamera con "USA COME PROVA") */
  initialFile?: File | null
}

const MAX_BYTES = 10 * 1024 * 1024

/** Conferma "missione compiuta" con foto prova facoltativa (upload o Fotocamera). */
export default function ProofDialog({ slug, busy, onConfirm, onClose, initialFile = null }: Props) {
  const [file, setFile] = useState<File | null>(initialFile)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [busy, onClose])

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 sm:items-center" onClick={() => !busy && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="proof-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in relative w-full max-w-md rounded-t-sm border border-line border-t-[3px] border-t-gold bg-navy-800 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink sm:rounded-sm"
      >
        <button type="button" aria-label="Chiudi" onClick={onClose} disabled={busy} className="absolute right-3 top-3 text-muted hover:text-ink">
          <X size={18} aria-hidden />
        </button>
        <p className="font-display text-sm font-bold uppercase tracking-[0.08em] text-gold">Ultimo passo</p>
        <h2 id="proof-title" className="mt-1 font-display text-3xl font-extrabold uppercase leading-none">
          Missione compiuta?
        </h2>
        <p className="mt-2 text-sm text-muted">Aggiungi una foto come prova (facoltativa): la vedrete solo tu e chi ti ha dato la missione.</p>

        {preview ? (
          <div className="relative mt-4">
            <img src={preview} alt="Anteprima foto prova" className="max-h-56 w-full rounded-sm object-cover" />
            <button
              type="button"
              onClick={() => {
                setFile(null)
                setPreview(null)
              }}
              className="absolute right-2 top-2 rounded-sm bg-navy-900/80 px-2 py-1 text-xs text-ink"
            >
              Rimuovi
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm border border-line bg-navy-700 px-3 font-display text-base font-bold uppercase tracking-[0.06em] hover:border-pink">
              <ImagePlus size={18} aria-hidden /> Carica foto
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null
                  if (f && f.size > MAX_BYTES) {
                    setError('La foto supera 10 MB, scegline una più leggera')
                    return
                  }
                  setError(null)
                  setFile(f)
                }}
              />
            </label>
            <Link
              to={`/fotocamera?missione=${slug}`}
              className="flex min-h-11 items-center justify-center gap-2 rounded-sm border border-line bg-navy-700 px-3 font-display text-base font-bold uppercase tracking-[0.06em] hover:border-pink"
            >
              <Camera size={18} aria-hidden /> Fotocamera
            </Link>
          </div>
        )}
        {error && <p className="mt-2 text-sm text-red">{error}</p>}

        <div className="mt-5 flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Annulla
          </Button>
          <Button block className="!bg-gold !text-navy-900 hover:!brightness-110" disabled={busy} onClick={() => onConfirm(file)}>
            {busy ? 'Invio…' : file ? 'Conferma con foto' : 'Conferma'}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
