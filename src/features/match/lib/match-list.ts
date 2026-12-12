import type { MatchStructure } from '../engine/structure'
import type { ModeConfig } from '../settings/game-modes'
import type { MatchStatus } from './match-view'

/** Egy játékos a listákban. */
export interface ListPlayer {
  id: string
  name: string
  image: string | null
  userId: string | null
}

/** Egy csapat a listákban: az állás a meccs állapotából (legek, szettek, maradék). */
export interface ListTeam {
  id: string
  name: string
  color: string
  icon: string | null
  players: ListPlayer[]
  legs: number
  sets: number
  /** Hátralévő pont az aktuális legben; null, amíg nincs kezdő csapat. */
  remaining: number | null
}

/** Egy meccs a listákban (matches oldal, klub, sidebar): nincsenek körök, az állás az állapotból jön. */
export interface MatchListItem {
  id: string
  status: MatchStatus
  startedAt: string
  endedAt: string | null
  club: { id: string; name: string; color: string } | null
  structure: MatchStructure
  game: ModeConfig
  winnerTeamId: string | null
  currentTeamId: string | null
  legNumber: number
  teams: ListTeam[]
}