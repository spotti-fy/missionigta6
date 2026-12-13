import { Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { NeedsActivationError, useAuth } from '../auth/AuthContext'
import Button from '../components/ui/Button'
import FieldLabel from '../components/ui/FieldLabel'
import { useToast } from '../components/ui/ToastContext'
import SenderBadge from '../components/mission/SenderBadge'
import { listLoginProfiles, type LoginProfile } from '../services/profileService'

/**
 * Accesso con la sola email (scelta dell'utente). Il codice via email resta per attivare
 * una volta i profili creati prima. ?next= = pagina a cui tornare; ?aggiungi=1 = aggiungi un profilo.
 */
export default function LoginPage() {
  const { user, configured, sendMagicLink, verifyCode, signInWithEmail } = useAuth()
  const [params] = useSearchParams()
  const adding = params.get('aggiungi') === '1'
  // in "aggiungi profilo" resto qui finché non entra un account diverso da quello di partenza
  const [startId] = useState(() => (adding ? (user?.id ?? null) : null))
  const [codeMode, setCodeMode] = useState(false)
  const [profiles, setProfiles] = useState<LoginProfile[]>([])
  const [showEmail, setShowEmail] = useState(false)

  useEffect(() => {
    if (!configured) return
    listLoginProfiles()
      .then(setProfiles)
      .catch(() => setProfiles([]))
  }, [configured])
  const rawNext = params.get('next') || '/'
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [verifying, setVerifying] = useState(false)
  const toast = useToast()

  if (user && (!adding || user.id !== startId)) return <Navigate to={next} replace />

  const quickLogin = async (e?: React.FormEvent, asEmail?: string) => {
    e?.preventDefault()
    const target = asEmail ?? email
    if (asEmail) setEmail(asEmail)
    setSending(true)
    try {
      await signInWithEmail(target)
    } catch (err) {
      if (err instanceof NeedsActivationError) {
        toast('Primo accesso con la nuova modalità: ti mando un codice via email, solo per questa volta')
        setCodeMode(true)
        try {
          await sendMagicLink(target, next)
          setSentTo(target.trim())
        } catch {
          toast('Invio del codice non riuscito, riprova tra un minuto', 'error')
        }
      } else {
        const msg = (err as Error).message || ''
        toast(/signups? not allowed|disabled/i.test(msg) ? 'Questa email non è tra i profili registrati' : `Accesso non riuscito: ${msg}`, 'error')
      }
    } finally {
      setSending(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      await sendMagicLink(email, next)
      setSentTo(email.trim())
    } catch (err) {
      const msg = (err as Error).message || ''
      toast(/rate|seconds/i.test(msg) ? 'Troppi tentativi, aspetta un minuto e riprova' : 'Invio non riuscito, controlla l’email e riprova', 'error')
    } finally {
      setSending(false)
    }
  }

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sentTo) return
    setVerifying(true)
    try {
      await verifyCode(sentTo, code)
    } catch {
      toast('Codice non valido o scaduto', 'error')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto px-4 py-8">
      <div className="w-full max-w-sm rounded-sm border border-line border-t-[3px] border-t-pink bg-navy-800 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
        <p className="font-display text-sm font-bold uppercase tracking-[0.08em] text-pink">Accesso</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold uppercase leading-none">Entra in missione</h1>

        {!configured ? (
          <p className="mt-4 text-sm text-muted">
            Supabase non è ancora configurato: aggiungi <code className="text-ink">VITE_SUPABASE_URL</code> e{' '}
            <code className="text-ink">VITE_SUPABASE_ANON_KEY</code> in <code className="text-ink">.env.local</code> e riavvia{' '}
            <code className="text-ink">npm run dev</code>.
          </p>
        ) : sentTo ? (
          <div className="mt-4">
            <p className="flex items-center gap-2 text-ink">
              <Mail size={18} className="text-pink" aria-hidden /> Controlla la tua email
            </p>
            <p className="mt-2 text-sm text-muted">
              Abbiamo inviato un link magico a <span className="text-ink">{sentTo}</span>. Aprilo per entrare: tornerai direttamente qui.
            </p>
            <form onSubmit={submitCode} className="mt-5 border-t border-line pt-4">
              <FieldLabel htmlFor="codice">Oppure inserisci il codice dell’email</FieldLabel>
              <div className="flex gap-2">
                <input
                  id="codice"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="123456"
                  className="h-12 min-w-0 flex-1 rounded-sm border border-line bg-navy-700 px-3 tracking-[0.3em] text-ink placeholder:text-muted/60 focus:border-pink focus:outline-none"
                />
                <Button type="submit" disabled={code.length < 6 || verifying}>
                  {verifying ? '…' : 'Entra'}
                </Button>
              </div>
            </form>
            <Button variant="ghost" className="mt-3 px-0" onClick={() => setSentTo(null)}>
              Usa un’altra email
            </Button>
          </div>
        ) : profiles.filter((p) => p.email !== user?.email).length > 0 && !showEmail && !codeMode ? (
          <div className="mt-5">
            <p className="mb-3 text-sm text-muted">{adding ? 'Quale profilo aggiungi?' : 'Chi sei?'}</p>
            <div className="flex flex-col gap-2">
              {profiles
                .filter((p) => p.email !== user?.email)
                .map((p) => (
                  <button
                    key={p.email}
                    type="button"
                    disabled={sending}
                    onClick={() => quickLogin(undefined, p.email)}
                    className="flex min-h-14 items-center gap-3 rounded-sm border border-line bg-navy-700 px-3 text-left hover:border-pink disabled:opacity-60"
                  >
                    <SenderBadge name={p.nickname} size="md" />
                    <span className="font-display text-2xl font-extrabold uppercase">{p.nickname}</span>
                  </button>
                ))}
            </div>
            <button type="button" onClick={() => setShowEmail(true)} className="mt-4 text-sm text-muted underline hover:text-ink">
              Entra con un’altra email
            </button>
          </div>
        ) : (
          <form onSubmit={codeMode ? submit : quickLogin} className="mt-5">
            <p className="mb-4 text-sm text-muted">
              {adding
                ? 'Aggiungi un profilo a questo dispositivo: inserisci la sua email. Quello di adesso resta memorizzato.'
                : codeMode
                  ? 'Ti mandiamo un link e un codice via email.'
                  : 'Basta la tua email: niente password, niente codici.'}
            </p>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@esempio.it"
              className="h-12 w-full rounded-sm border border-line bg-navy-700 px-3 text-ink placeholder:text-muted/80 focus:border-pink focus:outline-none"
            />
            <Button type="submit" block className="mt-4" disabled={sending || !email.includes('@')}>
              {sending ? 'Un attimo…' : codeMode ? 'Invia codice' : 'Entra'}
            </Button>
            <button type="button" onClick={() => setCodeMode((c) => !c)} className="mt-3 text-sm text-muted underline hover:text-ink">
              {codeMode ? 'Torna all’accesso con la sola email' : 'Problemi? Entra con un codice via email'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
