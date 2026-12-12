import type { Mission } from '../types/mission'

/** Dati finti per la Fase 1 (sostituiti da Supabase in Fase 3–4). */
export const MOCK_DRAFT: Mission = {
  id: 'draft',
  slug: 'draft',
  title: 'Ritira il pacco',
  category: 'commissioni',
  reward: 3,
  note: 'Vai al punto di ritiro e prendi il mio ordine.',
  placeName: 'Piazza della Resistenza, Sesto San Giovanni',
  lat: 45.5336,
  lng: 9.2342,
  forLabel: 'Lui',
  senderName: 'Sammy',
  status: 'open',
  visibility: 'private',
  createdAt: '2026-12-12T18:00:00Z',
}

export const MOCK_MISSIONS: Mission[] = [
  MOCK_DRAFT,
  {
    id: 'm2',
    slug: 'k3f9a2xq',
    title: 'Compra dei fiori',
    category: 'regali',
    reward: 2,
    note: 'Quelli gialli, non le solite rose.',
    placeName: 'Viale Casiraghi, Sesto San Giovanni',
    lat: 45.5372,
    lng: 9.2311,
    forLabel: 'Lui',
    senderName: 'Sammy',
    status: 'accepted',
    visibility: 'public',
    createdAt: '2026-12-11T10:00:00Z',
  },
  {
    id: 'm3',
    slug: 'p8d2m1zr',
    title: 'Monta i mobili',
    category: 'casa',
    reward: 1,
    note: 'Questo appartamento non si arreda da solo.',
    placeName: 'Parco Nord, Sesto San Giovanni',
    lat: 45.5312,
    lng: 9.2105,
    forLabel: 'Lui',
    senderName: 'Jess',
    status: 'completed',
    visibility: 'public',
    createdAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'm4',
    slug: 'r4t7y9ue',
    title: 'Prendi un caffè',
    category: 'cibo',
    reward: 1,
    note: null,
    placeName: 'Piazza Petazzi, Sesto San Giovanni',
    lat: 45.5298,
    lng: 9.2290,
    forLabel: 'Lui',
    senderName: 'Jess',
    status: 'failed',
    visibility: 'private',
    createdAt: '2026-12-09T08:00:00Z',
  },
]

export function findMockMission(slug: string | undefined): Mission | undefined {
  return MOCK_MISSIONS.find((m) => m.slug === slug)
}
