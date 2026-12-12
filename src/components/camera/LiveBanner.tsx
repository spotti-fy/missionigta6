import { useEffect, useRef } from 'react'
import { drawBanner, ensureFonts } from '../../lib/drawCard'
import type { Reward } from '../../types/mission'

/**
 * Banner sul video live (MISSIONE COMPIUTA / WASTED): disegnato con la stessa funzione dello scatto,
 * così l'anteprima e la foto finale coincidono.
 */
export default function LiveBanner({ kind, reward }: { kind: 'passed' | 'wasted'; reward: Reward }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let alive = true
    const draw = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const ctx = canvas.getContext('2d')
      if (!ctx || !w || !h) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      drawBanner(ctx, kind, reward, w, h)
    }
    draw()
    ensureFonts().then(() => alive && draw())
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)
    return () => {
      alive = false
      ro.disconnect()
    }
  }, [kind, reward])

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
}
