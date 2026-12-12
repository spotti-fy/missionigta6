import { forwardRef, useRef, type ReactNode } from 'react'

export interface Point {
  x: number
  y: number
}

interface Props {
  pos: Point
  /** Riduzione della card sul video (1 = grandezza piena) */
  scale: number
  /** Riceve la posizione proposta (va limitata all'area foto dal genitore) */
  onMove: (p: Point) => void
  children: ReactNode
}

/** Contenitore trascinabile (mouse, dito, frecce della tastiera) per la card sopra il video. */
const DraggableCard = forwardRef<HTMLDivElement, Props>(function DraggableCard({ pos, scale, onMove, children }, ref) {
  const drag = useRef<{ dx: number; dy: number; id: number } | null>(null)

  return (
    <div
      ref={ref}
      role="group"
      tabIndex={0}
      aria-label="Card della missione: trascinala per spostarla (anche con le frecce)"
      className="absolute left-0 top-0 cursor-grab touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-pink active:cursor-grabbing"
      style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`, transformOrigin: '0 0' }}
      onPointerDown={(e) => {
        drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, id: e.pointerId }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d || d.id !== e.pointerId) return
        onMove({ x: e.clientX - d.dx, y: e.clientY - d.dy })
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 40 : 10
        const delta: Record<string, Point> = {
          ArrowLeft: { x: -step, y: 0 },
          ArrowRight: { x: step, y: 0 },
          ArrowUp: { x: 0, y: -step },
          ArrowDown: { x: 0, y: step },
        }
        const d = delta[e.key]
        if (!d) return
        e.preventDefault()
        onMove({ x: pos.x + d.x, y: pos.y + d.y })
      }}
    >
      {children}
    </div>
  )
})

export default DraggableCard
