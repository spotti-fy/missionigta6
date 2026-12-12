import MissionCard from '../components/mission/MissionCard'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/ToastContext'
import { MOCK_DRAFT } from '../data/mockMissions'

const MODES = [
  { label: 'Missione compiuta', dot: 'text-gold' },
  { label: 'Wasted', dot: 'text-red' },
  { label: 'Missione personalizzata', dot: 'text-navy-900', active: true },
]

/** Anteprima del layout Fotocamera (funzioni reali in Fase 7). */
export default function FotocameraPage() {
  const toast = useToast()
  const soon = () => toast('Disponibile in Fase 7')

  return (
    <div className="relative flex h-full flex-col overflow-y-auto overflow-x-hidden bg-[radial-gradient(circle_at_75%_30%,rgba(244,106,168,0.12),transparent_40%),radial-gradient(circle_at_20%_75%,rgba(255,209,102,0.08),transparent_40%)]">
      <div className="p-4 sm:p-6">
        <MissionCard mission={MOCK_DRAFT} variant="camera" tag="Nuova missione" />
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-4">
        <div className="w-full max-w-md rounded-sm border-2 border-pink bg-navy-800 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.5)]">
          <span className="inline-block rounded-sm border border-pink px-2 py-0.5 font-display text-sm font-bold uppercase tracking-[0.08em] text-pink">
            Live camera
          </span>
          <p className="mt-3 text-[0.95rem] text-ink/90">
            Tocca Avvia fotocamera per consentire l&apos;accesso, oppure usa la fotocamera del dispositivo.
          </p>
          <Button block className="mt-4" onClick={soon}>
            Avvia fotocamera
          </Button>
          <Button variant="outline" className="mt-3" onClick={soon}>
            Usa fotocamera del dispositivo
          </Button>
          <p className="mt-4 text-sm text-muted">Le foto restano sul tuo dispositivo · Privacy</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
        <div className="grid w-full max-w-lg grid-cols-3 rounded-sm border border-line" role="tablist">
          {MODES.map((m) => (
            <button
              key={m.label}
              type="button"
              role="tab"
              aria-selected={!!m.active}
              onClick={soon}
              className={`px-1.5 py-2 font-display text-[0.8rem] leading-tight font-bold uppercase tracking-[0.05em] sm:px-4 sm:text-[0.95rem] ${
                m.active ? 'bg-pink text-navy-900' : 'bg-navy-800 text-ink'
              }`}
            >
              <span className={m.dot}>◆</span> {m.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-6">
          <Button variant="outline" className="border-t-2 border-t-pink" onClick={soon}>
            Modifica
          </Button>
          <button
            type="button"
            onClick={soon}
            aria-label="Scatta"
            className="h-[76px] w-[76px] rounded-full border-4 border-navy-900 bg-white shadow-[0_0_0_3px_#fff]"
          />
          <Button variant="outline" className="border-t-2 border-t-pink" onClick={soon}>
            Gira
          </Button>
        </div>
      </div>
    </div>
  )
}
