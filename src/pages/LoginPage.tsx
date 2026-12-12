import { Mail } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import Button from '../components/ui/Button'
import FieldLabel from '../components/ui/FieldLabel'
import { useToast } from '../components/ui/ToastContext'

/** Login con magic link (§9). ?next= è la pagina a cui tornare dopo il login. */
export default function LoginPage() {
  const { user, configured, sendMagicLink, verifyCode } = useAuth()
  const [params] = useSearchParams()
  const rawNext = params.get('next') || '/'
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [verifying, setVerifying] = useState(false)
  const toast = useToast()

  if (user) return <Navigate to={next} replace />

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
        ) : (
          <form onSubmit={submit} className="mt-5">
            <p className="mb-4 text-sm text-muted">Ti mandiamo un link via email: niente password.</p>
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
              {sending ? 'Invio…' : 'Invia link magico'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
