import { Navigate, useLocation } from 'react-router'
import type { ReactNode } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { currentAppPath } from '../../lib/appUrl'

/** Protegge una pagina: se non hai fatto l'accesso vai al login e poi torni qui. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to={`/accedi?next=${encodeURIComponent(currentAppPath(location))}`} replace />
  return <>{children}</>
}
