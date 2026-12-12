import { createContext, useContext } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Profile } from '../services/profileService'

export interface AuthState {
  /** false finché non sappiamo se c'è una sessione */
  ready: boolean
  configured: boolean
  user: User | null
  profile: Profile | null
  /** Nickname da mostrare (mai id o email) */
  nickname: string | null
  needsNickname: boolean
  sendMagicLink: (email: string, nextPath: string) => Promise<void>
  /** Accesso con il codice numerico ricevuto via email (alternativa al link) */
  verifyCode: (email: string, code: string) => Promise<void>
  updateNickname: (nickname: string) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth va usato dentro <AuthProvider>')
  return ctx
}
