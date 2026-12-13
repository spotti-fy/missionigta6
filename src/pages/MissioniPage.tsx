import { MapPin as MapPinIcon, Save, Share2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import SplitLayout from '../components/layout/SplitLayout'
import MissionMap from '../components/map/MissionMap'
import MapHint from '../components/map/MapHint'
import MapMarker from '../components/map/MapMarker'
import MissionPin from '../components/map/MissionPin'
import PinWithCard from '../components/map/PinWithCard'
import { PIN_OFFSET } from '../components/map/pinGeometry'
import PlaceSearch from '../components/map/PlaceSearch'
import { PencilButton } from '../components/mission/PanelHeader'
import NewMissionMenu from '../components/mission/NewMissionMenu'
import SenderNameEditor from '../components/mission/SenderNameEditor'
import VisibilityToggle from '../components/mission/VisibilityToggle'
import { FEATURES } from '../config/features'
import MyMissions from '../components/mission/MyMissions'
import ForMeList from '../components/mission/ForMeList'
import { useAssignedMissions } from '../hooks/useAssignedMissions'
import CategoryPicker from '../components/form/CategoryPicker'
import NoteButton from '../components/form/NoteButton'
import NoteField from '../components/form/NoteField'
import RewardPicker from '../components/form/RewardPicker'
import TextField from '../components/form/TextField'
import RecipientField from '../components/form/RecipientField'
import HomePlace from '../components/form/HomePlace'
import ShareLinkBox from '../components/mission/ShareLinkBox'
import Button from '../components/ui/Button'
import FieldLabel from '../components/ui/FieldLabel'
import { useToast } from '../components/ui/ToastContext'
import { isSupabaseConfigured } from '../services/supabaseClient'
import { cardOffset } from '../hooks/useCardOffset'
import { useMissionDraft } from '../hooks/useMissionDraft'
import { useMyMissions } from '../hooks/useMyMissions'
import { useSenderName } from '../hooks/useSenderName'
import { useUserLocation } from '../hooks/useUserLocation'
import { GeocodeError, reverseGeocode } from '../services/geocodeService'
import { distanceMeters, flyTo, getCenter, type LatLng, type MapInstance } from '../services/mapService'
import { FOR_MAX, NOTE_MAX, TITLE_MAX, createMission, deleteMission, subscribeMissionChanges, updateMission, type MissionInput } from '../services/missionService'
import { formatDistance } from '../lib/missionText'
import { shareMission } from '../lib/share'
import type { Mission } from '../types/mission'

export default function MissioniPage() {
  const { draft, update, reset, startEdit } = useMissionDraft()
  const [activeId, setActiveId] = useState<string | null>(draft.pin ? 'draft' : null)
  const [editingSender, setEditingSender] = useState(false)
  const [saving, setSaving] = useState(false)
  const [shareBox, setShareBox] = useState<{ mission: Mission; heading: string } | null>(null)
  const [senderOverride, setSenderOverride] = useSenderName()
  const mapRef = useRef<MapInstance | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const centeredOnUser = useRef(false)
  const reverseCtrl = useRef<AbortController | null>(null)
  /** Indirizzo con civico scelto a mano: se poi tocchi la mappa lì vicino lo teniamo invece del reverse geocoding */
  const lockedAddress = useRef<{ name: string; at: LatLng } | null>(null)
  const toast = useToast()
  const navigate = useNavigate()
  const { location } = useUserLocation()
  const { user, nickname } = useAuth()
  const { missions, setMissions, loading, reload } = useMyMissions(user?.id, (m) => toast(m, 'error'))
  const forMe = useAssignedMissions(user?.id)
  const reloadForMe = forMe.reload

  // Realtime: chi crea vede subito quando la missione viene accettata / compiuta / fallita
  useEffect(() => {
    if (!user) return
    return subscribeMissionChanges(`creator-${user.id}`, `creator_id=eq.${user.id}`, (c) => {
      const verb = { open: 'è di nuovo aperta', accepted: 'è stata accettata', completed: 'è stata compiuta! ♥', failed: 'è fallita' }[c.status]
      toast(`«${c.title}» ${verb}`, c.status === 'failed' ? 'error' : 'success')
      reload()
    })
  }, [user, toast, reload])

  // Realtime: nuove missioni assegnate a me
  useEffect(() => {
    if (!user) return
    return subscribeMissionChanges(
      `assignee-${user.id}`,
      `assignee_id=eq.${user.id}`,
      (c, event) => {
        if (event === 'INSERT') toast(`Nuova missione per te: «${c.title}»`, 'success')
        reloadForMe()
      },
      '*',
    )
  }, [user, toast, reloadForMe])

  const senderName = senderOverride || nickname || 'Tu'
  const canShare = Boolean(draft.pin && draft.title.trim() && !draft.pin.resolving)

  // Centro iniziale: posizione dell'utente se disponibile (altrimenti Sesto San Giovanni)
  useEffect(() => {
    if (location && mapRef.current && !centeredOnUser.current && !draft.pin) {
      centeredOnUser.current = true
      flyTo(mapRef.current, location, 13)
    }
  }, [location, draft.pin])

  const focus = useCallback((p: LatLng, keepZoom = false) => {
    const map = mapRef.current
    if (map) flyTo(map, p, keepZoom ? map.getZoom() : undefined, cardOffset(map.getContainer()))
  }, [])

  const placePin = useCallback(
    (p: LatLng, name?: string) => {
      reverseCtrl.current?.abort()
      setActiveId('draft')
      if (name) {
        update({ pin: { ...p, placeName: name, resolving: false } })
        return
      }
      update({ pin: { ...p, placeName: 'Ricerca indirizzo…', resolving: true } })
      const ctrl = new AbortController()
      reverseCtrl.current = ctrl
      const done = (placeName: string) => update({ pin: { ...p, placeName, resolving: false } })
      reverseGeocode(p, ctrl.signal)
        .then((n) => !ctrl.signal.aborted && done(n ?? 'Punto sulla mappa'))
        .catch((e) => {
          if ((e as Error).name === 'AbortError') return
          done('Punto sulla mappa')
          toast(e instanceof GeocodeError ? e.message : 'Indirizzo non trovato', 'error')
        })
    },
    [toast, update],
  )

  const draftMission: Mission | null = draft.pin
    ? {
        id: 'draft',
        slug: '',
        title: draft.title.trim() || 'Nuova missione',
        category: draft.category,
        reward: draft.reward,
        note: draft.showNote ? draft.note.trim() || null : null,
        placeName: draft.pin.placeName,
        lat: draft.pin.lat,
        lng: draft.pin.lng,
        forLabel: draft.forLabel,
        senderName,
        status: 'open',
        visibility: FEATURES.globale ? draft.visibility : 'private',
        createdAt: new Date().toISOString(),
      }
    : null

  const dist = (p: LatLng) => (location ? formatDistance(distanceMeters(location, p)) : undefined)

  const submit = async () => {
    if (!draft.pin || !draft.title.trim()) return
    if (!user) {
      toast('Accedi per condividere la missione: la bozza resta salvata')
      navigate('/accedi?next=/')
      return
    }
    const input: MissionInput = {
      title: draft.title,
      forLabel: draft.forLabel,
      senderName: senderOverride || null,
      placeName: draft.pin.placeName,
      lat: draft.pin.lat,
      lng: draft.pin.lng,
      category: draft.category,
      reward: draft.reward,
      note: draft.showNote ? draft.note : null,
      visibility: FEATURES.globale ? draft.visibility : 'private',
      assigneeId: draft.assigneeId,
    }
    setSaving(true)
    try {
      if (draft.editingId) {
        const saved = await updateMission(draft.editingId, input)
        setMissions((list) => list.map((m) => (m.id === saved.id ? saved : m)))
        reset()
        setActiveId(saved.id)
        toast('Missione aggiornata', 'success')
        return
      }
      const saved = await createMission(input)
      setMissions((list) => [saved, ...list])
      reset()
      setActiveId(saved.id)
      setShareBox({ mission: saved, heading: 'Missione creata' })
      const result = await shareMission(saved)
      toast(result === 'copied' ? 'Missione salvata · Link copiato' : 'Missione salvata', 'success')
    } catch (e) {
      toast((e as Error).message?.includes('Supabase') ? (e as Error).message : 'Salvataggio non riuscito, riprova', 'error')
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (m: Mission) => {
    try {
      await deleteMission(m.id)
      setMissions((list) => list.filter((x) => x.id !== m.id))
      if (draft.editingId === m.id) reset()
      if (activeId === m.id) setActiveId(null)
      toast('Missione eliminata')
    } catch {
      toast('Eliminazione non riuscita', 'error')
    }
  }

  const panel = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <NewMissionMenu
            title={draft.editingId ? 'Modifica missione' : 'Nuova missione'}
            onNew={() => {
              reset()
              setActiveId(null)
            }}
            onMine={() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          />
          <p className="mt-1.5 text-sm text-muted">Metti un pin e dai un nome alla missione</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {FEATURES.globale && <VisibilityToggle value={draft.visibility} onChange={(visibility) => update({ visibility })} />}
          <PencilButton label="Modifica nome mittente" onClick={() => setEditingSender((v) => !v)} />
        </div>
      </div>

      {shareBox && <ShareLinkBox mission={shareBox.mission} heading={shareBox.heading} onClose={() => setShareBox(null)} />}

      {editingSender && <SenderNameEditor value={senderOverride || nickname || ''} onSave={setSenderOverride} onClose={() => setEditingSender(false)} />}

      <div className="mt-5 flex flex-col gap-4 rounded-sm border border-line bg-navy-900/40 p-4">
        <div>
          <FieldLabel htmlFor="dove">Dove</FieldLabel>
          <PlaceSearch
            id="dove"
            getBias={() => (mapRef.current ? getCenter(mapRef.current) : undefined)}
            onSelect={(p) => {
              const city = p.context.split(' · ')[0].split(', ').pop()
              const name = city && city !== 'civico non mappato: pin sulla via' ? `${p.name}, ${city}` : p.name
              lockedAddress.current = p.approx ? { name, at: p } : null
              placePin(p, name)
              focus(p)
            }}
          />
          {draft.pin && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-pink">
              <MapPinIcon size={14} className="shrink-0" aria-hidden />
              <span className={`truncate ${draft.pin.resolving ? 'text-muted' : ''}`}>{draft.pin.placeName}</span>
            </p>
          )}
          {user && isSupabaseConfigured && (
            <HomePlace
              userId={user.id}
              pin={draft.pin}
              onToast={toast}
              onPick={(h) => {
                lockedAddress.current = null
                placePin(h, h.placeName)
                focus(h)
              }}
            />
          )}
        </div>

        <div className="grid gap-2.5">
          <TextField
            id="missione"
            label="Missione"
            value={draft.title}
            onChange={(title) => update({ title })}
            maxLength={TITLE_MAX}
            placeholder="es. Compra dei fiori, Prendi un caffè"
            showCounter
          />
          <RecipientField
            label="Per"
            forLabel={draft.forLabel}
            assigneeId={draft.assigneeId}
            myId={user?.id}
            maxLength={FOR_MAX}
            disabled={Boolean(draft.editingId && draft.recipientLocked)}
            onChange={(forLabel, assigneeId) => update({ forLabel, assigneeId })}
          />
        </div>

        <CategoryPicker value={draft.category} onChange={(category) => update({ category })} />

        <div>
          <FieldLabel>Ricompensa</FieldLabel>
          <div className="flex items-center justify-between gap-2">
            <RewardPicker value={draft.reward} onChange={(reward) => update({ reward })} />
            <NoteButton open={draft.showNote} onToggle={() => update({ showNote: !draft.showNote })} />
          </div>
        </div>

        {draft.showNote && <NoteField value={draft.note} onChange={(note) => update({ note })} maxLength={NOTE_MAX} />}
      </div>

      {user && <ForMeList missions={forMe.missions} loading={forMe.loading} />}

      <MyMissions
        ref={listRef}
        missions={missions}
        loading={loading}
        loggedIn={Boolean(user)}
        activeId={activeId}
        editingId={draft.editingId}
        onOpen={(m) => {
          setActiveId(m.id)
          focus(m)
        }}
        onEdit={(m) => {
          startEdit(m)
          setActiveId('draft')
          focus(m)
          // torna in cima al pannello (mobile: tutta la pagina; desktop: il pannello)
          for (let el = listRef.current?.parentElement; el; el = el.parentElement) el.scrollTop = 0
        }}
        onDelete={onDelete}
        onShare={(m) => {
          setShareBox({ mission: m, heading: 'Condividi missione' })
          for (let el = listRef.current?.parentElement; el; el = el.parentElement) el.scrollTop = 0
        }}
      />
    </>
  )

  const map = (
    <MissionMap
      onReady={(m) => {
        mapRef.current = m
        if (draft.pin) focus(draft.pin)
      }}
      onClick={(p) => {
        const lock = lockedAddress.current
        if (lock && distanceMeters(lock.at, p) < 800) placePin(p, lock.name)
        else {
          lockedAddress.current = null
          placePin(p)
        }
        // su schermi stretti sposta la mappa così la card accanto al pin resta visibile
        if ((mapRef.current?.getContainer().clientWidth ?? 1000) < 640) focus(p, true)
      }}
    >
      {!draft.pin && <MapHint text="Tocca la mappa per mettere il pin" />}

      {missions
        .filter((m) => m.id !== draft.editingId)
        .map((m) => (
          <MapMarker
            key={m.id}
            position={m}
            offset={PIN_OFFSET}
            front={activeId === m.id}
            label={m.title}
            onClick={() => setActiveId(activeId === m.id ? null : m.id)}
          >
            {activeId === m.id ? <PinWithCard mission={m} distance={dist(m)} /> : <MissionPin category={m.category} status={m.status} />}
          </MapMarker>
        ))}

      {draftMission && (
        <MapMarker position={draftMission} offset={PIN_OFFSET} front onClick={() => setActiveId('draft')}>
          {activeId === 'draft' ? (
            <PinWithCard mission={draftMission} tag={draft.editingId ? 'In modifica' : 'Nuova missione'} preview distance={dist(draftMission)} />
          ) : (
            <MissionPin category={draftMission.category} active distance={dist(draftMission)} />
          )}
        </MapMarker>
      )}
    </MissionMap>
  )

  const action = draft.editingId ? (
    <div className="flex gap-2">
      <Button variant="outline" onClick={() => (reset(), setActiveId(null))} disabled={saving}>
        Annulla
      </Button>
      <Button block disabled={!canShare || saving} onClick={submit} icon={<Save size={20} aria-hidden />}>
        {saving ? 'Salvataggio…' : 'Salva modifiche'}
      </Button>
    </div>
  ) : (
    <Button block disabled={!canShare || saving} onClick={submit} icon={<Share2 size={20} aria-hidden />}>
      {saving ? 'Salvataggio…' : 'Condividi missione'}
    </Button>
  )

  return <SplitLayout panel={panel} map={map} action={action} />
}
