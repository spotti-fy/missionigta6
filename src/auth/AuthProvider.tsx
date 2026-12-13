import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured, requireSupabase, supabase } from '../services/supabaseClient'
import { fetchProfile, saveNickname, type Profile } from '../services/profileService'
import { AuthContext, NeedsActivationError, type AuthState } from './AuthContext'
import { appUrl } from '../lib/appUrl'
import { useToast } from '../components/ui/ToastContext'
import { loadAccounts, removeAccount, upsertAccount, type SavedAccount } from '../lib/savedAccounts'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!isSupabaseConfigured)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileLoaded, setProfileLoaded] = useState(false)
  const [accounts, setAccounts] = useState<SavedAccount[]>(() => loadAccounts())

  const toast = useToast()

  useEffect(() => {
    if (!supabase) return
    // Errore nel link magico (es. scaduto o già usato): Supabase lo mette nell'URL
    const urlError = readAuthErrorFromUrl()
    const remember = (session: { user: User; refresh_token: string } | null) => {
      if (session?.refresh_token) setAccounts(upsertAccount({ userId: session.user.id, email: session.user.email ?? '', refreshToken: session.refresh_token }))
    }
    supabase.auth.getSession().then(({ data, error }) => {
      setUser(data.session?.user ?? null)
      remember(data.session)
      setReady(true)
      // sessione rimasta nel browser di un account che non esiste più (es. utente cancellato in Supabase)
      if (data.session) {
        const staleId = data.session.user.id
        supabase!.auth.getUser().then(({ error: userError }) => {
          if (userError && (userError.status === 401 || userError.status === 403 || /not.?found|does not exist/i.test(userError.message))) {
            setAccounts(removeAccount(staleId))
            supabase!.auth.signOut({ scope: 'local' })
            toast('Questo profilo non esiste più: entra di nuovo con la tua email', 'error')
          }
        })
      }
      if (urlError || error) {
        console.warn('[auth]', urlError ?? error)
        toast(authErrorMessage(urlError ?? error?.message ?? ''), 'error')
        clearAuthParamsFromUrl()
      }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      remember(session)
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
      .then((p) => {
        if (cancelled) return
        setProfile(p ?? { id: userId, nickname: null })
        if (p?.nickname) setAccounts(upsertAccount({ userId, nickname: p.nickname }))
      })
      .catch(() => !cancelled && setProfile({ id: userId, nickname: null }))
      .finally(() => !cancelled && setProfileLoaded(true))
    return () => {
      cancelled = true
    }
  }, [userId])

  // Dopo un accesso con codice: imposta una volta la password fissa, così le volte dopo basta l'email
  useEffect(() => {
    const email = user?.email?.toLowerCase()
    if (!supabase || !userId || !email) return
    const flag = `missioni.emailLogin.${userId}`
    if (localStorage.getItem(flag)) return
    supabase.auth.updateUser({ password: emailPassword(email) }).then(({ error }) => {
      if (!error || /different|same/i.test(error.message)) localStorage.setItem(flag, '1')
    })
  }, [userId, user?.email])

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
      setAccounts(upsertAccount({ userId, nickname }))
    },
    [userId],
  )

  /**
   * Accesso con la sola email (scelta dell'utente: app per due persone, niente di privato).
   * Sotto c'è una password fissa ricavata dall'email; se l'account non esiste viene creato.
   */
  const signInWithEmail = useCallback(async (email: string) => {
    const sb = requireSupabase()
    const clean = email.trim().toLowerCase()
    const password = emailPassword(clean)
    const first = await sb.auth.signInWithPassword({ email: clean, password })
    if (!first.error) return
    if (!/invalid login credentials/i.test(first.error.message)) throw first.error
    const up = await sb.auth.signUp({ email: clean, password })
    // account già esistente ma senza questa password (creato con il codice): va attivato una volta
    if (up.error && (up.error.code === 'user_already_exists' || /already registered|already exists/i.test(up.error.message))) throw new NeedsActivationError()
    if (up.error) throw up.error
    if (up.data.session) return
    // account creato prima, senza questa password (accesso con codice): va attivato una volta
    throw new NeedsActivationError()
  }, [])

  /** Passa a un altro profilo memorizzato senza rifare l'accesso. */
  const switchAccount = useCallback(async (targetId: string) => {
    const target = loadAccounts().find((a) => a.userId === targetId)
    if (!target) throw new Error('Profilo non trovato')
    const { data, error } = await requireSupabase().auth.refreshSession({ refresh_token: target.refreshToken })
    if (error || !data.session) {
      setAccounts(removeAccount(targetId))
      throw new Error('Sessione di questo profilo scaduta: accedi di nuovo')
    }
  }, [])

  const signOut = useCallback(async () => {
    // "local": esce solo da questo dispositivo e toglie il profilo dall'elenco
    if (userId) setAccounts(removeAccount(userId))
    await requireSupabase().auth.signOut({ scope: 'local' })
  }, [userId])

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
      signInWithEmail,
      switchAccount,
      otherAccounts: accounts.filter((a) => a.userId !== userId),
    }),
    [ready, userId, profileLoaded, user, profile, sendMagicLink, verifyCode, updateNickname, signOut, signInWithEmail, switchAccount, accounts],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Password fissa ricavata dall'email (l'accesso è di fatto solo con l'email, per scelta). */
function emailPassword(email: string): string {
  return `missioni:${email}:accesso-rapido`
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
