import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { NICKNAME_MAX } from '../../services/profileService'
import Button from '../ui/Button'
import FieldLabel from '../ui/FieldLabel'
import { useToast } from '../ui/ToastContext'

interface Props {
  submitLabel?: string
  onDone?: () => void
}

/** Campo nickname (max 20) con salvataggio sul profilo. */
export default function NicknameForm({ submitLabel = 'Salva', onDone }: Props) {
  const { nickname, updateNickname, signOut } = useAuth()
  const [value, setValue] = useState(nickname ?? '')
  const [saving, setSaving] = useState(false)
  const toast = useToast()
  const clean = value.trim()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!clean) return
    setSaving(true)
    try {
      await updateNickname(clean)
      toast('Nickname salvato', 'success')
      onDone?.()
    } catch (err) {
      const e = err as { message?: string; code?: string }
      console.error('[nickname]', err)
      if (e.code === '23503') {
        // l'account della sessione non esiste più nel database: si rientra da capo
        await signOut()
        toast('Il tuo accesso era scaduto: entra di nuovo con la tua email', 'error')
        return
      }
      toast(`Impossibile salvare il nickname: ${e.message ?? 'errore sconosciuto'}${e.code ? ` (${e.code})` : ''}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <FieldLabel htmlFor="nickname">Nickname</FieldLabel>
      <input
        id="nickname"
        value={value}
        onChange={(e) => setValue(e.target.value.slice(0, NICKNAME_MAX))}
        maxLength={NICKNAME_MAX}
        autoComplete="nickname"
        autoFocus
        placeholder="es. Sammy"
        className="h-12 w-full rounded-sm border border-line bg-navy-700 px-3 text-ink placeholder:text-muted/80 focus:border-pink focus:outline-none"
      />
      <p className="mt-1.5 text-right text-xs text-muted">
        {value.length}/{NICKNAME_MAX}
      </p>
      <Button type="submit" block className="mt-3" disabled={!clean || saving}>
        {saving ? 'Salvataggio…' : submitLabel}
      </Button>
    </form>
  )
}
