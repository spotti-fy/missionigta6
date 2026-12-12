import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured, requireSupabase, supabase } from '../services/supabaseClient'
import { fetchProfile, saveNickname, type Profile } from '../services/profileService'
import { AuthContext, type AuthState } from './AuthContext'
import { appUrl } from '../lib/appUrl'
import { useToast } from '../components/ui/ToastContext'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!isSupabaseConfigured)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileLoaded, setProfileLoaded] = useState(false)

  const toast = useToast()

  useEffect(() => {
    if (!supabase) return
    // Errore nel link magico (es. scaduto o già usato): Supabase lo mette nell'URL
    const urlError = readAuthErrorFromUrl()
    supabase.auth.getSession().then(({ data, error }) => {
      setUser(data.session?.user ?? null)
      setReady(true)
      if (urlError || error) {
        console.warn('[auth]', urlError ?? error)
        toast(authErrorMessage(urlError ?? error?.message ?? ''), 'error')
        clearAuthParamsFromUrl()
      }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setReady(true)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  // Carica il profilo quando cambia l'utente
  const userId = user?.id
  useEffect(() => {
    let cancelled = false
    setProfile(null)
    setProfileLoaded(false)
    if (!userId) return
    fetchProfile(userId)
      .then((p) => !cancelled && setProfile(p ?? { id: userId, nickname: null }))
      .catch(() => !cancelled && setProfile({ id: userId, nickname: null }))
      .finally(() => !cancelled && setProfileLoaded(true))
    return () => {
      cancelled = true
    }
  }, [userId])

  const verifyCode = useCallback(async (email: string, code: string) => {
    const { error } = await requireSupabase().auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' })
    if (error) throw error
  }, [])

  const sendMagicLink = useCallback(async (email: string, nextPath: string) => {
    const { error } = await requireSupabase().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: appUrl(nextPath || '/'), shouldCreateUser: true },
    })
    if (error) throw error
  }, [])

  const updateNickname = useCallback(
    async (nickname: string) => {
      if (!userId) throw new Error('Non hai effettuato l’accesso')
      setProfile(await saveNickname(userId, nickname))
    },
    [userId],
  )

  const signOut = useCallback(async () => {
    await requireSupabase().auth.signOut()
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      ready: ready && (!userId || profileLoaded),
      configured: isSupabaseConfigured,
      user,
      profile,
      nickname: profile?.nickname ?? null,
      needsNickname: Boolean(userId && profileLoaded && !profile?.nickname),
      sendMagicLink,
      verifyCode,
      updateNickname,
      signOut,
    }),
    [ready, userId, profileLoaded, user, profile, sendMagicLink, verifyCode, updateNickname, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function readAuthErrorFromUrl(): string | null {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const query = new URLSearchParams(window.location.search)
  return (
    params.get('error_description') || params.get('error_code') || query.get('error_description') || query.get('error_code') || null
  )
}

function clearAuthParamsFromUrl() {
  const url = new URL(window.location.href)
  ;['error', 'error_code', 'error_description'].forEach((k) => url.searchParams.delete(k))
  window.history.replaceState(window.history.state, '', url.pathname + url.search)
}

function authErrorMessage(raw: string): string {
  if (/expired|invalid|otp/i.test(raw)) return 'Link di accesso scaduto o già usato: richiedine uno nuovo e aprilo subito'
  return `Accesso non riuscito: ${raw}`
}
