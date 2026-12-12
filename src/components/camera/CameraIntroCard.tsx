import { useRef } from 'react'
import Button from '../ui/Button'

interface Props {
  busy: boolean
  onStart: () => void
  onFile: (file: File) => void
}

/** Card "LIVE CAMERA" mostrata prima di chiedere l'accesso alla fotocamera (§8). */
export default function CameraIntroCard({ busy, onStart, onFile }: Props) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="w-full max-w-md rounded-sm border-2 border-pink bg-navy-800 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.5)]">
      <span className="inline-block rounded-sm border border-pink px-2 py-0.5 font-display text-sm font-bold uppercase tracking-[0.08em] text-pink">
        Live camera
      </span>
      <p className="mt-3 text-[0.95rem] text-ink/90">
        Tocca Avvia fotocamera per consentire l&apos;accesso, oppure usa la fotocamera del dispositivo.
      </p>
      <Button block className="mt-4" disabled={busy} onClick={onStart}>
        {busy ? 'Avvio…' : 'Avvia fotocamera'}
      </Button>
      <Button variant="outline" className="mt-3 w-full sm:w-auto" onClick={() => input.current?.click()}>
        Usa fotocamera del dispositivo
      </Button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onFile(f)
          e.target.value = ''
        }}
      />
      <p className="mt-4 text-sm text-muted">Le foto restano sul tuo dispositivo · Privacy</p>
    </div>
  )
}
