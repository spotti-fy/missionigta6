import { Check, Flag, Navigation, Skull } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import SplitLayout from '../components/layout/SplitLayout'
import MissionMap from '../components/map/MissionMap'
import MapMarker from '../components/map/MapMarker'
import { PIN_OFFSET } from '../components/map/pinGeometry'
import MissionPin from '../components/map/MissionPin'
import MissionCard from '../components/mission/MissionCard'
import ProofDialog from '../components/mission/ProofDialog'
import ProofPhoto from '../components/mission/ProofPhoto'
import ShareLinkBox from '../components/mission/ShareLinkBox'
import SoundToggle from '../components/mission/SoundToggle'
import ResultOverlay from '../components/overlay/ResultOverlay'
import Button from '../components/ui/Button'
import FullPageLoader from '../components/ui/FullPageLoader'
import { useToast } from '../components/ui/ToastContext'
import { findMockMission } from '../data/mockMissions'
import { useSoundPref } from '../hooks/useSoundPref'
import { useUserLocation } from '../hooks/useUserLocation'
import { appleMapsUrl, googleMapsUrl, isApplePlatform } from '../lib/directions'
import { formatDistance } from '../lib/missionText'
import { takePendingProof } from '../lib/proofHandoff'
import { compressImage } from '../lib/compressImage'
import { distanceMeters } from '../services/mapService'
import { acceptMission, finishMission, getMissionBySlug, subscribeMissionChanges, type SharedMission } from '../services/missionService'
import { uploadProof } from '../services/storageService'
import { isSupabaseConfigured } from '../services/supabaseClient'

const STATUS_TOAST = {
  open: 'La missione è di nuovo aperta',
  accepted: 'Missione accettata!',
  completed: 'Missione compiuta! ♥',
  failed: 'Missione fallita',
} as const

/** Pagina missione condivisa /m/:slug (§6). Visibile senza login. */
export default function MissionPage() {
  const { slug = '' } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { location } = useUserLocation()
  const [sound, setSound] = useSoundPref()
  const mock = findMockMission(slug)
  const [shared, setShared] = useState<SharedMission | null | undefined>(() =>
    mock ? { mission: mock, hasAssignee: false, isCreator: false, isAssignee: false } : isSupabaseConfigured ? undefined : null,
  )
  const [busy, setBusy] = useState(false)
  const [proofOpen, setProofOpen] = useState(false)
  const [overlay, setOverlay] = useState<'passed' | 'wasted' | null>(null)
  const [showShare, setShowShare] = useState(false)
  const [confirmFail, setConfirmFail] = useState(false)
  const [params, setParams] = useSearchParams()
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [proofError, setProofError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (mock || !isSupabaseConfigured) return
    try {
      setShared(await getMissionBySlug(slug))
    } catch {
      setShared(null)
    }
  }, [slug, mock])

  // ricarica quando cambia l'utente (i flag "sono il creatore / destinatario" dipendono dal login)
  useEffect(() => {
    load()
  }, [load, user?.id])

  // Realtime: chi ha creato la missione (o la sta svolgendo) vede i cambi di stato dal vivo
  const missionId = shared?.mission.id
  const involved = Boolean(shared && (shared.isCreator || shared.isAssignee))
  const isCreator = Boolean(shared?.isCreator)
  useEffect(() => {
    if (!missionId || !involved || mock) return
    return subscribeMissionChanges(`mission-${missionId}`, `id=eq.${missionId}`, (c) => {
      setShared((s) => (s ? { ...s, mission: { ...s.mission, status: c.status } } : s))
      if (isCreator) toast(STATUS_TOAST[c.status], c.status === 'failed' ? 'error' : 'success')
      load()
    })
  }, [missionId, involved, isCreator, mock, toast, load])

  // ?prova=1: arrivo dalla Fotocamera con "USA COME PROVA" → apri la conferma con lo scatto
  const wantsProof = params.get('prova') === '1'
  const canFinish = Boolean(shared && shared.isAssignee && shared.mission.status === 'accepted')
  useEffect(() => {
    if (!wantsProof || shared === undefined) return
    const file = takePendingProof(slug)
    setParams({}, { replace: true })
    if (file && canFinish) {
      setProofFile(file)
      setProofOpen(true)
    } else if (file) {
      toast('Questa missione non può più ricevere una prova', 'error')
    }
  }, [wantsProof, shared, canFinish, slug, setParams, toast])

  if (shared === undefined) return <FullPageLoader text="Caricamento missione…" />

  if (!shared) {
    return (
      <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="font-display text-4xl font-extrabold uppercase">Missione non trovata</h1>
        <p className="text-muted">Il link potrebbe essere sbagliato o la missione è stata eliminata.</p>
        <Link to="/" className="font-display text-lg font-bold uppercase tracking-[0.06em] text-pink hover:text-pink-light">
          Torna alle missioni
        </Link>
      </div>
    )
  }

  const { mission, hasAssignee, isAssignee } = shared
  const distance = location ? formatDistance(distanceMeters(location, mission)) : undefined
  const apple = isApplePlatform()
  const mapsUrl = apple ? appleMapsUrl(mission.lat, mission.lng) : googleMapsUrl(mission.lat, mission.lng)
  const otherMapsUrl = apple ? googleMapsUrl(mission.lat, mission.lng) : appleMapsUrl(mission.lat, mission.lng)
  const loginUrl = `/accedi?next=${encodeURIComponent(`/m/${slug}`)}`

  const accept = async () => {
    if (!user) return navigate(loginUrl)
    setBusy(true)
    try {
      await acceptMission(slug)
      toast('Missione accettata: ora tocca a te!', 'success')
      await load()
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const finish = async (status: 'completed' | 'failed', file?: File | null) => {
    setBusy(true)
    setProofError(null)
    try {
      let proofPath: string | null = null
      if (file) {
        try {
          proofPath = await uploadProof(mission.id, await compressImage(file))
        } catch (e) {
          // non chiudo la missione: l'utente sceglie se riprovare o concludere senza foto
          setProofError(`Foto non caricata (${(e as Error).message || 'errore'}). Riprova oppure togli la foto e concludi senza.`)
          return
        }
      }
      await finishMission(slug, status, proofPath)
      setProofOpen(false)
      setProofFile(null)
      setConfirmFail(false)
      setOverlay(status === 'completed' ? 'passed' : 'wasted')
      await load()
    } catch (e) {
      const msg = (e as Error).message || 'Operazione non riuscita'
      if (proofOpen) setProofError(`Missione non conclusa: ${msg}`)
      else toast(msg, 'error')
    } finally {
      setBusy(false)
    }
  }

  let action: React.ReactNode
  if (isCreator) {
    action = (
      <Button block variant="outline" onClick={() => setShowShare((v) => !v)}>
        {showShare ? 'Nascondi link' : 'Condividi link'}
      </Button>
    )
  } else if (mission.status === 'open' && (!hasAssignee || isAssignee || !user)) {
    action = (
      <Button block disabled={busy} onClick={accept} icon={<Check size={20} aria-hidden />}>
        {!user ? 'Accedi per accettare' : busy ? 'Un attimo…' : 'Accetta missione'}
      </Button>
    )
  } else if (mission.status === 'accepted' && isAssignee) {
    action = (
      <div className="flex gap-2">
        {confirmFail ? (
          <>
            <Button variant="outline" disabled={busy} onClick={() => setConfirmFail(false)}>
              No
            </Button>
            <Button block className="!bg-red !text-white" disabled={busy} onClick={() => finish('failed')} icon={<Skull size={18} aria-hidden />}>
              Sì, ho fallito
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" className="!border-red !text-red" disabled={busy} onClick={() => setConfirmFail(true)} icon={<Skull size={18} aria-hidden />}>
              Ho fallito
            </Button>
            <Button block className="!bg-gold !text-navy-900" disabled={busy} onClick={() => setProofOpen(true)} icon={<Flag size={18} aria-hidden />}>
              Missione compiuta
            </Button>
          </>
        )}
      </div>
    )
  }

  const statusLine = (() => {
    if (isCreator) {
      if (mission.status === 'open') return hasAssignee ? `In attesa che ${mission.assigneeNickname ?? 'il destinatario'} accetti` : 'In attesa che qualcuno accetti'
      if (mission.status === 'accepted') return `Accettata da ${mission.assigneeNickname ?? 'qualcuno'}`
      if (mission.status === 'completed') return `Compiuta da ${mission.assigneeNickname ?? 'qualcuno'} ♥`
      return `${mission.assigneeNickname ?? 'Il destinatario'} ha fallito`
    }
    if (mission.status === 'open' && hasAssignee && !isAssignee && user) return `Missione riservata a ${mission.assigneeNickname ?? 'un altro utente'}`
    if (mission.status === 'accepted' && !isAssignee) return `Già accettata da ${mission.assigneeNickname ?? 'qualcuno'}`
    if (mission.status === 'accepted') return 'Missione accettata: quando hai finito, dillo qui sotto'
    if (mission.status === 'completed') return isAssignee ? 'Hai compiuto questa missione ♥' : 'Missione compiuta'
    if (mission.status === 'failed') return isAssignee ? 'Hai fallito questa missione' : 'Missione fallita'
    return null
  })()

  const panel = (
    <>
      <p className="field-label mb-3">
        Missione per {mission.forLabel}
        {isCreator && <span className="ml-2 text-pink">· creata da te</span>}
      </p>
      <MissionCard mission={mission} variant="large" />
      {distance && <p className="mt-2 text-sm text-muted">A {distance} da te</p>}
      {statusLine && (
        <p
          className={`mt-3 rounded-sm border-l-4 bg-navy-900/50 px-3 py-2 text-sm ${
            mission.status === 'completed' ? 'border-gold' : mission.status === 'failed' ? 'border-red' : 'border-pink'
          }`}
        >
          {statusLine}
        </p>
      )}
      {isCreator && showShare && <ShareLinkBox mission={mission} heading="Condividi missione" onClose={() => setShowShare(false)} />}

      <a
        href={mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-line bg-navy-800 px-4 font-display text-lg font-bold uppercase tracking-[0.06em] text-ink hover:border-pink hover:text-pink-light"
      >
        <Navigation size={18} aria-hidden />
        Apri in mappe
      </a>
      <p className="mt-1.5 text-center text-xs text-muted">
        oppure{' '}
        <a href={otherMapsUrl} target="_blank" rel="noreferrer" className="underline hover:text-ink">
          {apple ? 'Google Maps' : 'Apple Mappe'}
        </a>
      </p>

      {(isCreator || isAssignee) && (mission.status === 'completed' || mission.status === 'failed') && (
        <ProofPhoto missionId={mission.id} refreshKey={mission.status} />
      )}

      <div className="mt-5">
        <SoundToggle on={sound} onChange={setSound} />
      </div>
    </>
  )

  const map = (
    <MissionMap center={mission} zoom={15}>
      <MapMarker position={mission} offset={PIN_OFFSET} label={mission.title}>
        <MissionPin category={mission.category} status={mission.status} active={mission.status === 'open' || mission.status === 'accepted'} distance={distance} />
      </MapMarker>
    </MissionMap>
  )

  return (
    <>
      <SplitLayout panel={panel} map={map} action={action} />
      {proofOpen && (
        <ProofDialog
          slug={slug}
          busy={busy}
          initialFile={proofFile}
          error={proofError}
          onConfirm={(f) => finish('completed', f)}
          onClose={() => {
            setProofOpen(false)
            setProofFile(null)
            setProofError(null)
          }}
        />
      )}
      {overlay && <ResultOverlay kind={overlay} reward={mission.reward} sound={sound} onDone={() => setOverlay(null)} />}
    </>
  )
}
