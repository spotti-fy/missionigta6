import type { ReactNode } from 'react'

interface Props {
  panel: ReactNode
  map: ReactNode
  /** Bottone primario: sticky in fondo al pannello (mobile e desktop). */
  action?: ReactNode
}

/**
 * Desktop (≥900px): pannello sinistro 400px + mappa che riempie il resto.
 * Mobile: mappa sopra (~50vh), pannello sotto scrollabile, azione sticky in basso.
 */
export default function SplitLayout({ panel, map, action }: Props) {
  return (
    <div className="h-full overflow-y-auto overflow-x-hidden desk:flex desk:flex-row-reverse desk:overflow-hidden">
      <section className="relative h-[50vh] min-h-[280px] desk:h-full desk:min-h-0 desk:flex-1" aria-label="Mappa">
        {map}
      </section>
      <aside className="flex min-h-[50vh] flex-col bg-navy-800 desk:h-full desk:min-h-0 desk:w-[400px] desk:shrink-0 desk:border-r desk:border-line">
        <div className="flex-1 px-4 py-5 sm:px-6 desk:overflow-y-auto">{panel}</div>
        {action && (
          <div className="sticky bottom-0 z-20 border-t border-line bg-navy-800 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
            {action}
          </div>
        )}
      </aside>
    </div>
  )
}
