import { Loader2, MapPin, Search, SearchCheck, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { GeocodeError, searchAddressPrecise, searchPlaces, type Place } from '../../services/geocodeService'
import type { LatLng } from '../../services/mapService'
import { useToast } from '../ui/ToastContext'

interface Props {
  id?: string
  /** Centro mappa corrente per il bias dei risultati */
  getBias?: () => LatLng | undefined
  onSelect: (place: Place) => void
}

/** Ricerca luoghi Photon: debounce 300ms, dropdown nome + città (§3). */
export default function PlaceSearch({ id, getBias, onSelect }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const debounced = useDebouncedValue(query, 300)
  const toast = useToast()
  const listId = useId()
  const skipNext = useRef<string | null>(null)
  const [failed, setFailed] = useState(false)
  /** true = risultati dalla ricerca precisa (Nominatim) */
  const [precise, setPrecise] = useState(false)
  const preciseCtrl = useRef<AbortController | null>(null)

  useEffect(() => {
    const q = debounced.trim()
    if (skipNext.current === debounced) {
      skipNext.current = null
      return
    }
    if (q.length < 2) {
      setResults([])
      setLoading(false)
      return
    }
    const ctrl = new AbortController()
    setLoading(true)
    searchPlaces(q, getBias?.(), ctrl.signal)
      .then((r) => {
        setFailed(false)
        setPrecise(false)
        setResults(r)
        setHighlight(0)
        setOpen(true)
      })
      .catch((e) => {
        if ((e as Error).name === 'AbortError') return
        setResults([])
        setFailed(true)
        toast(e instanceof GeocodeError ? e.message : 'Errore nella ricerca', 'error')
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false)
      })
    return () => ctrl.abort()
    // getBias/toast sono stabili per il nostro uso
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  /** Ricerca indirizzo precisa (Nominatim): solo su richiesta, non mentre si scrive. */
  const runPrecise = () => {
    const q = query.trim()
    if (q.length < 3) return
    preciseCtrl.current?.abort()
    const ctrl = new AbortController()
    preciseCtrl.current = ctrl
    setLoading(true)
    setOpen(true)
    searchAddressPrecise(q, getBias?.(), ctrl.signal)
      .then((r) => {
        setResults(r)
        setPrecise(true)
        setFailed(false)
        setHighlight(0)
        if (r.length === 0) toast('Indirizzo non trovato: prova senza civico oppure tocca la mappa nel punto giusto')
      })
      .catch((e) => {
        if ((e as Error).name === 'AbortError') return
        toast(e instanceof GeocodeError ? e.message : 'Errore nella ricerca', 'error')
      })
      .finally(() => !ctrl.signal.aborted && setLoading(false))
  }

  const choose = (p: Place) => {
    onSelect(p)
    if (p.approx) toast('Civico non presente su OpenStreetMap: il pin è sulla via, tocca la mappa nel punto esatto per spostarlo')
    skipNext.current = p.name
    setQuery(p.name)
    setOpen(false)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && (!open || results.length === 0)) {
      e.preventDefault()
      runPrecise()
      return
    }
    if (!open || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => (h + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => (h - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(results[highlight])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const showEmpty = open && !loading && !failed && debounced.trim().length >= 2 && results.length === 0
  const canPrecise = !precise && query.trim().length >= 3

  return (
    <div className="relative">
      <div className="flex h-12 items-center gap-2 rounded-sm border border-line bg-navy-700 px-3 focus-within:border-pink">
        <Search size={18} className="shrink-0 text-muted" aria-hidden />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPrecise(false)
            setOpen(true)
          }}
          onFocus={() => results.length && setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          placeholder="Cerca un luogo, un indirizzo o tocca la mappa"
          className="min-w-0 flex-1 bg-transparent text-ink placeholder:text-muted/80 focus:outline-none md:text-[15px]"
        />
        {loading && <Loader2 size={16} className="shrink-0 animate-spin text-muted" aria-label="Ricerca in corso" />}
        {!loading && query && (
          <button
            type="button"
            aria-label="Cancella ricerca"
            onClick={() => {
              setQuery('')
              setResults([])
            }}
            className="shrink-0 text-muted hover:text-ink"
          >
            <X size={16} aria-hidden />
          </button>
        )}
      </div>

      {open && (results.length > 0 || showEmpty || canPrecise) && (
        <ul
          id={listId}
          role="listbox"
          className="animate-pop-in absolute inset-x-0 top-[calc(100%+4px)] z-30 max-h-72 overflow-y-auto rounded-sm border border-line bg-navy-800 py-1 shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
        >
          {showEmpty && <li className="px-3 py-2.5 text-sm text-muted">Nessun luogo trovato</li>}
          {results.map((p, i) => (
            <li key={p.id} role="option" aria-selected={i === highlight}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(p)}
                onMouseEnter={() => setHighlight(i)}
                className={`flex w-full items-start gap-2.5 px-3 py-2 text-left ${i === highlight ? 'bg-navy-700' : ''}`}
              >
                <MapPin size={16} className={`mt-0.5 shrink-0 ${p.approx ? 'text-gold' : 'text-pink'}`} aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate text-[0.95rem] text-ink">{p.name}</span>
                  {p.context && <span className={`block truncate text-xs ${p.approx ? 'text-gold/80' : 'text-muted'}`}>{p.context}</span>}
                </span>
              </button>
            </li>
          ))}
          {canPrecise && !loading && (
            <li>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={runPrecise}
                className="flex w-full items-center gap-2.5 border-t border-line px-3 py-2.5 text-left text-sm text-pink hover:bg-navy-700"
              >
                <SearchCheck size={16} className="shrink-0" aria-hidden />
                <span className="min-w-0 truncate">
                  Non lo trovi? Cerca indirizzo preciso «{query.trim()}»
                </span>
              </button>
            </li>
          )}
          {precise && results.length > 0 && <li className="px-3 pb-1 pt-1.5 text-[10px] text-muted">Indirizzi da Nominatim · © OpenStreetMap</li>}
        </ul>
      )}
    </div>
  )
}
