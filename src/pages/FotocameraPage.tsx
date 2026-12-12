import { Camera, SwitchCamera, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import CameraIntroCard from '../components/camera/CameraIntroCard'
import DraggableCard, { type Point } from '../components/camera/DraggableCard'
import LiveBanner from '../components/camera/LiveBanner'
import MissionPicker, { CUSTOM } from '../components/camera/MissionPicker'
import ModeSwitch from '../components/camera/ModeSwitch'
import OverlayEditor, { type OverlayText } from '../components/camera/OverlayEditor'
import PhotoPreview from '../components/camera/PhotoPreview'
import MissionCard from '../components/mission/MissionCard'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/ToastContext'
import { findMockMission } from '../data/mockMissions'
import { useAssignedMissions } from '../hooks/useAssignedMissions'
import { useMyMissions } from '../hooks/useMyMissions'
import { useSenderName } from '../hooks/useSenderName'
import { STATUS_LABEL } from '../lib/missionText'
import { setPendingProof } from '../lib/proofHandoff'
import { CameraError, captureComposite, startCamera, stopStream, type CameraMode, type Facing } from '../services/cameraService'
import { DEFAULT_CITY } from '../services/mapService'
import { getMissionBySlug, type SharedMission } from '../services/missionService'
import { isSupabaseConfigured } from '../services/supabaseClient'
import type { Mission } from '../types/mission'

type Source = { kind: 'video' } | { kind: 'image'; url: string } | null

const MARGIN = 12

function fileNameFor(title: string) {
  const s = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `missione-${s || 'foto'}.png`
}

/** Tab Fotocamera (§8): foto con la card della missione sopra, tutto in locale. */
export default function FotocameraPage() {
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { user, nickname } = useAuth()
  const [senderName] = useSenderName()
  const paramSlug = params.get('missione')

  const { missions: mine } = useMyMissions(user?.id, (m) => toast(m, 'error'))
  const { missions: forMe } = useAssignedMissions(user?.id)
  const [linked, setLinked] = useState<SharedMission | null>(() => {
    const mock = paramSlug ? findMockMission(paramSlug) : undefined
    return mock ? { mission: mock, hasAssignee: false, isCreator: false, isAssignee: false } : null
  })

  const [choice, setChoice] = useState(paramSlug ?? CUSTOM)
  const [mode, setMode] = useState<CameraMode>(paramSlug ? 'passed' : 'custom')
  const [edits, setEdits] = useState<OverlayText | null>(null)
  const [editing, setEditing] = useState(false)

  const [source, setSource] = useState<Source>(null)
  const [facing, setFacing] = useState<Facing>('environment')
  const [starting, setStarting] = useState(false)
  const [shooting, setShooting] = useState(false)
  const [shot, setShot] = useState<Blob | null>(null)
  const [pos, setPos] = useState<Point>({ x: MARGIN, y: MARGIN })
  const [scale, setScale] = useState(1)

  const streamRef = useRef<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  // missione aperta da link (?missione=slug), anche se non è tra le mie
  useEffect(() => {
    if (!paramSlug || !isSupabaseConfigured || findMockMission(paramSlug)) return
    let alive = true
    getMissionBySlug(paramSlug)
      .then((s) => alive && setLinked(s))
      .catch(() => alive && setLinked(null))
    return () => {
      alive = false
    }
  }, [paramSlug, user?.id])

  const customMission: Mission = useMemo(
    () => ({
      id: 'custom',
      slug: '',
      title: 'La mia missione',
      category: 'commissioni',
      reward: 3,
      note: '',
      placeName: '',
      lat: DEFAULT_CITY.lat,
      lng: DEFAULT_CITY.lng,
      forLabel: '',
      senderName: senderName || nickname || 'Io',
      status: 'open',
      visibility: 'private',
      createdAt: '',
    }),
    [senderName, nickname],
  )

  const extra = linked && !mine.some((m) => m.slug === linked.mission.slug) && !forMe.some((m) => m.slug === linked.mission.slug) ? linked.mission : null
  const base: Mission =
    choice === CUSTOM
      ? customMission
      : (forMe.find((m) => m.slug === choice) ?? mine.find((m) => m.slug === choice) ?? (linked?.mission.slug === choice ? linked.mission : customMission))
  const mission: Mission = edits ? { ...base, ...edits } : base
  const isReal = base.id !== 'custom'
  const canUseAsProof =
    isReal && base.status === 'accepted' && (forMe.some((m) => m.slug === base.slug) || (linked?.mission.slug === base.slug && linked.isAssignee))

  const tag = mode === 'custom' ? 'Nuova missione' : undefined
  const statusText = mode === 'passed' ? STATUS_LABEL.completed : mode === 'wasted' ? STATUS_LABEL.failed : isReal ? STATUS_LABEL[base.status] : 'Personalizzata'

  // --- fotocamera -------------------------------------------------------------
  const stopCamera = useCallback(() => {
    stopStream(streamRef.current)
    streamRef.current = null
  }, [])

  useEffect(() => stopCamera, [stopCamera])

  const open = async (face: Facing) => {
    setStarting(true)
    try {
      const stream = await startCamera(face)
      stopCamera()
      streamRef.current = stream
      setFacing(face)
      setSource({ kind: 'video' })
      const v = videoRef.current
      if (v) {
        v.srcObject = stream
        v.play().catch(() => {})
      }
    } catch (e) {
      const denied = e instanceof CameraError && e.kind === 'denied'
      toast(denied ? 'Accesso alla fotocamera negato, usa la fotocamera del dispositivo' : 'Fotocamera non disponibile, usa la fotocamera del dispositivo', 'error')
    } finally {
      setStarting(false)
    }
  }

  // collega lo stream quando il <video> compare
  useEffect(() => {
    const v = videoRef.current
    if (source?.kind === 'video' && v && streamRef.current && v.srcObject !== streamRef.current) {
      v.srcObject = streamRef.current
      v.play().catch(() => {})
    }
  }, [source])

  // libera l'URL dell'immagine scelta
  useEffect(() => {
    if (source?.kind !== 'image') return
    const url = source.url
    return () => URL.revokeObjectURL(url)
  }, [source])

  const useFile = (file: File) => {
    stopCamera()
    setSource({ kind: 'image', url: URL.createObjectURL(file) })
  }

  const close = () => {
    stopCamera()
    setSource(null)
  }

  // --- card trascinabile, sempre dentro l'area foto -----------------------------
  // sul video la card si riduce per lasciare spazio al banner (≈ 62% della larghezza, 42% dell'altezza)
  const fitScale = useCallback(() => {
    const stage = stageRef.current
    const card = cardRef.current
    if (!stage || !card || !card.offsetWidth) return 1
    const s = Math.min((stage.clientWidth * 0.62) / card.offsetWidth, (stage.clientHeight * 0.42) / card.offsetHeight)
    return Math.min(1, Math.max(0.5, s))
  }, [])

  const clamp = useCallback((p: Point, s: number): Point => {
    const stage = stageRef.current
    const card = cardRef.current
    if (!stage || !card) return p
    const maxX = Math.max(0, stage.clientWidth - card.offsetWidth * s)
    const maxY = Math.max(0, stage.clientHeight - card.offsetHeight * s)
    return { x: Math.min(Math.max(0, p.x), maxX), y: Math.min(Math.max(0, p.y), maxY) }
  }, [])

  useLayoutEffect(() => {
    if (!source || !stageRef.current) return
    const update = () => {
      const s = fitScale()
      setScale(s)
      setPos((p) => clamp(p, s))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(stageRef.current)
    if (cardRef.current) ro.observe(cardRef.current)
    return () => ro.disconnect()
  }, [source, clamp, fitScale])

  // --- scatto -----------------------------------------------------------------
  const shoot = async () => {
    if (!source) return open(facing)
    const el = source.kind === 'video' ? videoRef.current : imgRef.current
    const stage = stageRef.current
    const card = cardRef.current
    if (!el || !stage || !card) return
    setShooting(true)
    try {
      const blob = await captureComposite({
        source: el,
        stage: { width: stage.clientWidth, height: stage.clientHeight },
        card: { x: pos.x, y: pos.y, width: card.offsetWidth * scale },
        mission,
        mode,
        tag,
        statusText,
        mirror: source.kind === 'video' && facing === 'user',
      })
      setShot(blob)
    } catch {
      toast('Scatto non riuscito, riprova', 'error')
    } finally {
      setShooting(false)
    }
  }

  const flip = () => {
    const next: Facing = facing === 'user' ? 'environment' : 'user'
    if (source?.kind === 'video') open(next)
    else setFacing(next)
  }

  const useAsProof = (file: File) => {
    setPendingProof(base.slug, file)
    navigate(`/m/${base.slug}?prova=1`)
  }

  const card = <MissionCard mission={mission} variant="camera" tag={tag} statusText={statusText} />
  const live = source !== null
  const mirror = source?.kind === 'video' && facing === 'user'

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[radial-gradient(circle_at_75%_30%,rgba(244,106,168,0.12),transparent_40%),radial-gradient(circle_at_20%_75%,rgba(255,209,102,0.08),transparent_40%)]">
      <div className="flex justify-center px-4 pt-3 sm:px-6">
        <MissionPicker
          value={choice}
          mine={mine}
          forMe={forMe}
          extra={extra}
          onChange={(v) => {
            setChoice(v)
            setEdits(null)
          }}
        />
      </div>

      <div
        ref={stageRef}
        className={`relative mx-3 mt-3 min-h-0 flex-1 rounded-sm sm:mx-6 ${live ? 'overflow-hidden border border-line bg-black' : 'overflow-y-auto'}`}
      >
        {source?.kind === 'video' && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`absolute inset-0 h-full w-full object-cover ${mirror ? '-scale-x-100' : ''} ${mode === 'wasted' ? 'grayscale brightness-[.8]' : ''}`}
          />
        )}
        {source?.kind === 'image' && (
          <img
            ref={imgRef}
            src={source.url}
            alt="Foto scelta"
            onError={() => {
              toast('Formato foto non supportato, prova con un JPG o PNG', 'error')
              close()
            }}
            className={`absolute inset-0 h-full w-full object-cover ${mode === 'wasted' ? 'grayscale brightness-[.8]' : ''}`}
          />
        )}

        {live ? (
          <>
            {mode !== 'custom' && <LiveBanner kind={mode} reward={mission.reward} />}
            <DraggableCard ref={cardRef} pos={pos} scale={scale} onMove={(p) => setPos(clamp(p, scale))}>
              {card}
            </DraggableCard>
            <button
              type="button"
              onClick={close}
              aria-label={source.kind === 'video' ? 'Chiudi fotocamera' : 'Togli foto'}
              className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-navy-900/80 text-ink hover:text-pink"
            >
              <X size={20} aria-hidden />
            </button>
          </>
        ) : (
          <div className="flex min-h-full flex-col gap-4 py-1">
            <div>{card}</div>
            <div className="flex flex-1 items-center justify-center pb-2">
              <CameraIntroCard busy={starting} onStart={() => open(facing)} onFile={useFile} />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <ModeSwitch value={mode} onChange={setMode} />
        <div className="flex items-center gap-6">
          <Button variant="outline" className="w-28 border-t-2 border-t-pink" onClick={() => setEditing(true)}>
            Modifica
          </Button>
          <button
            type="button"
            onClick={shoot}
            disabled={shooting || starting}
            aria-label={live ? 'Scatta' : 'Avvia fotocamera'}
            className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full border-4 border-navy-900 bg-white text-navy-900 shadow-[0_0_0_3px_#fff] transition-transform active:scale-95 disabled:opacity-60"
          >
            {!live && <Camera size={26} aria-hidden />}
          </button>
          <Button
            variant="outline"
            className="w-28 border-t-2 border-t-pink"
            onClick={flip}
            disabled={source?.kind === 'image' || starting}
            icon={<SwitchCamera size={18} aria-hidden />}
          >
            Gira
          </Button>
        </div>
      </div>

      {editing && (
        <OverlayEditor
          value={{ title: mission.title, note: mission.note ?? '', placeName: mission.placeName, reward: mission.reward }}
          onSave={(v) => {
            setEdits(v)
            setEditing(false)
          }}
          onClose={() => setEditing(false)}
        />
      )}

      {shot && (
        <PhotoPreview
          blob={shot}
          fileName={fileNameFor(mission.title)}
          shareTitle={mission.title}
          canUseAsProof={canUseAsProof}
          onUseAsProof={useAsProof}
          onRetake={() => setShot(null)}
          onToast={toast}
        />
      )}
    </div>
  )
}
