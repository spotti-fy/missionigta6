import { useCallback, useState, type ReactNode } from 'react'
import { ToastContext, type ToastKind } from './ToastContext'

interface Toast {
  id: number
  message: string
  kind: ToastKind
}

const KIND_STYLE: Record<ToastKind, string> = {
  info: 'border-l-pink',
  success: 'border-l-gold',
  error: 'border-l-red',
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const show = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, kind }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] flex flex-col items-center gap-2 px-4 desk:bottom-6" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-pop-in pointer-events-auto max-w-sm rounded-sm border border-line border-l-4 bg-navy-800 px-4 py-2.5 text-sm text-ink shadow-[0_10px_30px_rgba(0,0,0,0.45)] ${KIND_STYLE[t.kind]}`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
