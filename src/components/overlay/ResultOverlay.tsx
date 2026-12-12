import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { Reward } from '../../types/mission'
import { playMissionPassed, playWasted } from '../../lib/sound'

interface Props {
  kind: 'passed' | 'wasted'
  reward: Reward
  sound: boolean
  onDone: () => void
}

const DURATION = 2600

/**
 * Overlay a schermo intero: "MISSIONE COMPIUTA" oro con ombra nera netta, oppure "WASTED" rosso
 * con lo sfondo desaturato. Montato fuori da #root così il filtro grigio non lo tocca.
 */
export default function ResultOverlay({ kind, reward, sound, onDone }: Props) {
  useEffect(() => {
    if (sound) (kind === 'passed' ? playMissionPassed : playWasted)()
    const root = document.getElementById('root')
    if (kind === 'wasted') root?.classList.add('wasted-fx')
    const t = window.setTimeout(onDone, DURATION)
    return () => {
      window.clearTimeout(t)
      root?.classList.remove('wasted-fx')
    }
    // eseguito una volta per overlay
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const passed = kind === 'passed'
  return createPortal(
    <div
      role="alert"
      aria-live="assertive"
      onClick={onDone}
      className={`fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center px-4 text-center ${
        passed ? 'bg-[radial-gradient(circle,rgba(20,26,48,0.55),rgba(20,26,48,0.85))]' : 'bg-black/45'
      }`}
    >
      <div className="relative w-full py-6 sm:py-9">
      <div className="overlay-band absolute inset-0 bg-black/55" />
      <p
        className={`overlay-pop relative font-display text-[3.2rem] font-extrabold uppercase leading-none tracking-[0.02em] sm:text-[6.5rem] ${
          passed ? 'text-gold' : 'text-red'
        }`}
        style={{ textShadow: '4px 4px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000' }}
      >
        {passed ? 'Missione compiuta' : 'Wasted'}
      </p>
      {passed && (
        <p className="overlay-pop-late relative mt-3 font-display text-2xl font-extrabold uppercase tracking-[0.08em] text-white sm:text-4xl" style={{ textShadow: '3px 3px 0 #000' }}>
          <span className="text-pink">+{'♥'.repeat(reward)}</span> Rispetto
        </p>
      )}
      </div>
    </div>,
    document.body,
  )
}
