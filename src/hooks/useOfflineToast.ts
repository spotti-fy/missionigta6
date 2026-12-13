import { useEffect } from 'react'
import { useToast } from '../components/ui/ToastContext'

/** Avvisa quando la connessione cade o torna (§11: toast "offline"). */
export function useOfflineToast() {
  const toast = useToast()
  useEffect(() => {
    const off = () => toast('Sei offline: mappa, ricerca e salvataggi non funzionano finché non torna la connessione', 'error')
    const on = () => toast('Di nuovo online', 'success')
    if (!navigator.onLine) off()
    window.addEventListener('offline', off)
    window.addEventListener('online', on)
    return () => {
      window.removeEventListener('offline', off)
      window.removeEventListener('online', on)
    }
  }, [toast])
}
