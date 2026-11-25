import type { DartEntry, OutMode } from '../visit-input'

export type ScopeKind = 'player' | 'team'

/** Egy mentett kör: a statisztika-motor ezt kapja meg minden dobás után. */
export interface VisitEvent {
  matchId: string
  legId: string
  legNumber: number
  teamId: string
  playerId: string
  score: number
  /** A kör nyilai, ha ismertek (nyilankénti módban). */
  darts: DartEntry[] | null
  dartsThrown: number
  forced: boolean
  startingScore: number
  outMode: OutMode
  remainingBefore: number
  remainingAfter: number
  checkout: boolean
  doubleDarts: number | null
}

export interface LegEndEvent {
  matchId: string
  legId: string
  legNumber: number
  winnerTeamId: string
  winnerPlayerId: string
}

/** A meccs vége: az ELO-hoz minden szükséges (csapatok, játékosok, userId-k). */
export interface MatchEndEvent {
  matchId: string
  winnerTeamId: string
  teams: { teamId: string; players: { playerId: string; userId: string | null }[] }[]
}

/** Megfigyelő: a motorra iratkozik fel (statisztika-készletek, később az ELO). */
export interface StatsObserver {
  onVisit?(e: VisitEvent): void
  onLegEnd?(e: LegEndEvent): void
  onMatchEnd?(e: MatchEndEvent): void
}