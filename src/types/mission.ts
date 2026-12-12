export type CategoryId =
  | 'commissioni'
  | 'fitness'
  | 'guida'
  | 'shopping'
  | 'cibo'
  | 'appuntamenti'
  | 'regali'
  | 'casa'

export type MissionStatus = 'open' | 'accepted' | 'completed' | 'failed'
export type Visibility = 'private' | 'public'
export type Reward = 1 | 2 | 3

/** Campi della card (allineati al modello dati §10, in camelCase). */
export interface Mission {
  id: string
  slug: string
  title: string
  category: CategoryId
  reward: Reward
  note?: string | null
  placeName: string
  lat: number
  lng: number
  forLabel: string
  /** Nickname di chi assegna la missione (mai id o email). */
  senderName: string
  status: MissionStatus
  visibility: Visibility
  createdAt: string
  /** Account registrato a cui è assegnata (scelto nel campo PER o chi l'ha accettata) */
  assigneeId?: string | null
  assigneeNickname?: string | null
}

export type MissionCardVariant = 'map' | 'large' | 'camera'
