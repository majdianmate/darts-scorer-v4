import type { MatchStructure } from '../engine/structure'
import type { X01State } from '../engine/x01'
import type { GameMode, ModeConfig } from '../settings/game-modes'
import type { MATCH } from '../settings/match'
import type { ScoreEntryMode } from './score-entry'
import type { DartEntry } from './visit-input'

export type MatchStatus = 'ONGOING' | 'ENDED' | 'ABANDONED'

/** A meccs változó része: ezt írja felül minden szerver-visszaigazolás és minden realtime jelzés. */
export interface MatchHead {
  status: MatchStatus
  /** A játékmód állapota (most X01); null, amíg a kezdő csapat nincs eldöntve (bull-off). */
  state: X01State | null
  /** Az utolsó kör sorszáma. */
  version: number
  startingTeamId: string | null
  currentTeamId: string | null
  winnerTeamId: string | null
  /** ISO időbélyeg: a meccs lezárásának ideje (visszavonásra null). */
  endedAt: string | null
  /** ISO időbélyeg: a régebbi jelzést nem alkalmazzuk újra. */
  updatedAt: string
}

/** Egy elmentett kör. A legek, a maradék és a statisztika ebből számolódik (`lib/history.ts`, `lib/stats`). */
export interface TurnRow {
  id: string
  seq: number
  teamId: string
  playerId: string
  /** A leghez beszámított pont (bust: 0). */
  score: number
  dartsThrown: number
  /** A nyilak, ha ismertek (nyilankénti bevitel). */
  darts: DartEntry[] | null
  forced: boolean
  /** A kiszálló nyílra dobott nyilak száma (double / master outnál). */
  checkoutAttempts: number | null
  createdAt: string
}

/** A játékos saját beállításai (csak regisztrált játékosnál). */
export interface PlayerUser {
  scoreEntry: ScoreEntryMode
  color: string | null
  elo: number
}

export interface PlayerView {
  id: string
  name: string
  image: string | null
  userId: string | null
  position: number
  user: PlayerUser | null
  /** A meccs ELO-változása (csak lezárt, rangsorolt meccsnél kitöltött). */
  eloBefore: number | null
  eloAfter: number | null
  /** ELO Shield: ha a játékos veszít, az ELO-ja nem csökken. */
  eloShield?: boolean
}

export interface TeamView {
  id: string
  name: string
  color: string
  icon: string | null
  position: number
  players: PlayerView[]
}

/** Amit a meccs oldala lát: a meccs, a csapatok és az összes kör. */
export interface MatchView extends MatchHead {
  id: string
  club: { id: string; name: string; color: string } | null
  startedAt: string
  mode: GameMode
  structure: MatchStructure
  /** A meccs szerkezeti beállításai teljes egészében (a szerkesztőhöz: starter, startingTeam is). */
  matchSettings: ReturnType<typeof MATCH.parse>
  game: ModeConfig
  teams: TeamView[]
  /** Az összes kör, sorszám szerint növekvően. */
  turns: TurnRow[]
  /** Dobhat-e a felhasználó (a meccs létrehozója vagy játékosa). */
  canScore: boolean
  /** A megnéző saját pontbeviteli módja (a beállításaiból). */
  viewerScoreEntry: ScoreEntryMode
}