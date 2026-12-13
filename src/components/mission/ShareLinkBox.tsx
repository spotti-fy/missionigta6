import { Copy, Share2, X } from 'lucide-react'
import type { Mission } from '../../types/mission'
import { copyText, missionUrl, shareMission } from '../../lib/share'
import Button from '../ui/Button'
import { useToast } from '../ui/ToastContext'

interface Props {
  mission: Mission
  heading?: string
  onClose: () => void
}

/** Riquadro "Missione creata" con il link e i pulsanti Condividi / Copia link. */
export default function ShareLinkBox({ mission, heading = 'Missione creata', onClose }: Props) {
  const toast = useToast()
  const url = missionUrl(mission.slug)
  const canNativeShare = typeof navigator.share === 'function'

  return (
    <div className="animate-pop-in relative mt-4 rounded-sm border border-pink border-t-[3px] bg-navy-900/60 p-4">
      <button type="button" aria-label="Chiudi" onClick={onClose} className="absolute right-2 top-2 p-1 text-muted hover:text-ink">
        <X size={16} aria-hidden />
      </button>
      <p className="font-display text-sm font-bold uppercase tracking-[0.08em] text-pink">{heading}</p>
      <p className="mt-0.5 truncate pr-6 font-display text-xl font-extrabold uppercase">{mission.title}</p>
      <p className="mt-2 text-sm text-muted">
        {mission.assigneeNickname ? `Assegnata a ${mission.assigneeNickname}. ` : ''}Manda questo link a chi deve compierla:
      </p>
      <input
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        aria-label="Link della missione"
        className="mt-2 h-10 w-full rounded-sm border border-line bg-navy-700 px-3 text-base text-ink focus:border-pink focus:outline-none"
      />
      <div className="mt-3 flex gap-2">
        {canNativeShare && (
          <Button
            className="flex-1"
            icon={<Share2 size={18} aria-hidden />}
            onClick={async () => {
              const r = await shareMission(mission)
              if (r === 'copied') toast('Link copiato', 'success')
            }}
          >
            Condividi
          </Button>
        )}
        <Button
          variant={canNativeShare ? 'outline' : 'primary'}
          className="flex-1"
          icon={<Copy size={18} aria-hidden />}
          onClick={async () => {
            await copyText(url)
            toast('Link copiato', 'success')
          }}
        >
          Copia link
        </Button>
      </div>
    </div>
  )
}
