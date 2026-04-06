// Tipos específicos para el dominio de League of Legends (duos de botlane).

export type ChampionId = string
export type ChampionName = string
export type ChampionImageUrl = string

export interface Champion {
  id: ChampionId
  name: ChampionName
  imageUrl: ChampionImageUrl
}

// Estilos / etiquetas de un duo (podemos ampliar en el futuro).
export type DuoLabel = 'peel' | 'poke' | 'engage'

export type DuoId = string

export interface Duo {
  id: DuoId
  champion1Id: ChampionId
  champion2Id: ChampionId
  labels: DuoLabel[]
}

export type ComparisonId = string

export type ComparisonWinner = 'A' | 'B' | 'tie'

export interface DuoComparison {
  id: ComparisonId
  name: string
  duoA: Duo
  duoB: Duo
  winner: ComparisonWinner
  notes?: string
  createdAt: string // ISO date
  updatedAt: string // ISO date
}

