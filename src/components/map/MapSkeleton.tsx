/** Skeleton di caricamento della mappa. */
export default function MapSkeleton() {
  return (
    <div className="skeleton absolute inset-0 z-[5] flex items-center justify-center" aria-label="Caricamento mappa">
      <span className="font-display text-lg font-bold uppercase tracking-[0.08em] text-muted">Caricamento mappa…</span>
    </div>
  )
}
