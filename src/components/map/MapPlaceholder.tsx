import type { ReactNode } from 'react'

interface Props {
  children?: ReactNode
}

/**
 * Sfondo mappa finto per la Fase 1 (colori GTA: acqua blu, terra grigio chiaro,
 * parchi verdi, strade crema). Verrà sostituito da MapLibre + OpenFreeMap in Fase 2.
 */
export default function MapPlaceholder({ children }: Props) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#e6e9ef]" role="img" aria-label="Mappa (anteprima)">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 600" aria-hidden>
        <defs>
          <pattern id="blocks" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
            <rect width="40" height="40" fill="#e6e9ef" />
            <rect x="4" y="4" width="32" height="32" fill="#d6dae3" />
          </pattern>
        </defs>
        <rect width="800" height="600" fill="url(#blocks)" />
        <ellipse cx="140" cy="140" rx="90" ry="60" fill="#8fc98a" />
        <ellipse cx="640" cy="470" rx="110" ry="70" fill="#8fc98a" />
        <rect x="560" y="90" width="90" height="70" fill="#8fc98a" />
        <path d="M-20 520 C 120 470, 220 560, 330 470 S 430 260, 520 230 S 700 120, 830 60" fill="none" stroke="#29a3d0" strokeWidth="46" strokeLinecap="round" />
        <path d="M0 300 L 800 260" stroke="#f6edc4" strokeWidth="14" />
        <path d="M380 0 L 430 600" stroke="#f6edc4" strokeWidth="14" />
        <path d="M0 80 L 800 420" stroke="#fff" strokeWidth="8" />
        <path d="M120 600 L 260 0" stroke="#fff" strokeWidth="8" />
        <path d="M600 0 L 700 600" stroke="#fff" strokeWidth="8" />
      </svg>
      <p className="absolute bottom-1 right-2 z-10 rounded-sm bg-white/80 px-1.5 py-0.5 text-[10px] text-navy-900">
        Anteprima mappa · mappa reale in Fase 2
      </p>
      {children}
    </div>
  )
}
