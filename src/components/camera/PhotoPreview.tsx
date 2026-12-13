import { Download, Flag, RotateCcw, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Button from '../ui/Button'

interface Props {
  blob: Blob
  fileName: string
  shareTitle: string
  /** Mostra "USA COME PROVA" (sono il destinatario e la missione è accettata) */
  canUseAsProof: boolean
  onUseAsProof: (file: File) => void
  onRetake: () => void
  onToast: (msg: string, kind?: 'info' | 'error' | 'success') => void
}

/** Anteprima dello scatto: SALVA (PNG), CONDIVIDI (Web Share con file), RIFAI. */
export default function PhotoPreview({ blob, fileName, shareTitle, canUseAsProof, onUseAsProof, onRetake, onToast }: Props) {
  const [url, setUrl] = useState('')
  const file = new File([blob], fileName, { type: 'image/png' })

  useEffect(() => {
    const u = URL.createObjectURL(blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onRetake()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onRetake])

  const save = () => {
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
    onToast('Foto salvata', 'success')
  }

  const share = async () => {
    const data = { files: [file], title: shareTitle }
    if (navigator.canShare?.(data)) {
      try {
        await navigator.share(data)
      } catch (e) {
        if ((e as DOMException).name !== 'AbortError') onToast('Condivisione non riuscita', 'error')
      }
      return
    }
    save()
    onToast('Condivisione non disponibile qui: foto salvata, condividila dalla galleria')
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] flex flex-col bg-navy-900/95 p-4 pb-[max(2rem,env(safe-area-inset-bottom))]" role="dialog" aria-modal="true" aria-label="Anteprima foto">
      <div className="flex min-h-0 flex-1 items-center justify-center">
        {url && <img src={url} alt="Foto con la card della missione" className="max-h-full max-w-full rounded-sm border border-line object-contain shadow-[0_14px_40px_rgba(0,0,0,0.5)]" />}
      </div>
      <div className="mx-auto mt-4 grid w-full max-w-lg grid-cols-2 gap-2">
        <Button onClick={save} icon={<Download size={18} aria-hidden />}>
          Salva
        </Button>
        <Button variant="outline" onClick={share} icon={<Share2 size={18} aria-hidden />}>
          Condividi
        </Button>
        {canUseAsProof && (
          <Button className="col-span-2 !bg-gold !text-navy-900 hover:!brightness-110" onClick={() => onUseAsProof(file)} icon={<Flag size={18} aria-hidden />}>
            Usa come prova e concludi
          </Button>
        )}
        <Button variant="ghost" className="col-span-2" onClick={onRetake} icon={<RotateCcw size={18} aria-hidden />}>
          Rifai
        </Button>
      </div>
    </div>,
    document.body,
  )
}
