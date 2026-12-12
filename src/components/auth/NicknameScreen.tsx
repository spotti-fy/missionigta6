import NicknameForm from './NicknameForm'

/** Schermata obbligatoria al primo accesso: scegli il nickname. */
export default function NicknameScreen() {
  return (
    <div className="flex h-full items-center justify-center overflow-y-auto px-4 py-8">
      <div className="w-full max-w-sm rounded-sm border border-line border-t-[3px] border-t-pink bg-navy-800 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
        <p className="font-display text-sm font-bold uppercase tracking-[0.08em] text-pink">Benvenuto</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold uppercase leading-none">Scegli il tuo nickname</h1>
        <p className="mt-3 text-sm text-muted">Lo vedrà chi riceve le tue missioni. Puoi cambiarlo quando vuoi.</p>
        <div className="mt-5">
          <NicknameForm submitLabel="Continua" />
        </div>
      </div>
    </div>
  )
}
