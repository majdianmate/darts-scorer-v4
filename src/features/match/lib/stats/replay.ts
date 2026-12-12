import type { DartEntry, OutMode } from '../visit-input'
import { MatchStatsEngine, type Roster } from './engine'
import type { VisitEvent } from './events'

export interface ReplayTurn {
  legId: string
  teamId: string
  playerId: string
  score: number
  darts: unknown
  dartsThrown: number
  forced: boolean
  /** A kiszálló nyílra (duplára, master outnál triplára) dobott nyilak száma, ahogy a kör mentésekor tárolódott. */
  checkoutAttempts?: number
}

export interface ReplayInput {
  matchId: string
  roster: Roster
  legs: { id: string; number: number }[]
  /** Időrendben. */
  turns: ReplayTurn[]
  startingScore: number
  outMode: OutMode
}

/** A statisztikát nulláról újraépíti a körökből (a meccs vége eseményt nem játssza újra). */
export function replayStats(i: ReplayInput): MatchStatsEngine {
  const engine = new MatchStatsEngine(i.roster)
  const legNumber = new Map(i.legs.map((l) => [l.id, l.number]))
  const scored = new Map<string, number>()

  for (const t of i.turns) {
    const key = `${t.legId}:${t.teamId}`
    const before = Math.max(0, i.startingScore - (scored.get(key) ?? 0))
    scored.set(key, (scored.get(key) ?? 0) + t.score)
    const checkout = before - t.score <= 0

    const event: VisitEvent = {
      matchId: i.matchId,
      legId: t.legId,
      legNumber: legNumber.get(t.legId) ?? 0,
      teamId: t.teamId,
      playerId: t.playerId,
      score: t.score,
      darts: Array.isArray(t.darts) ? (t.darts as unknown as DartEntry[]) : null,
      dartsThrown: t.dartsThrown,
      forced: t.forced,
      startingScore: i.startingScore,
      outMode: i.outMode,
      remainingBefore: before,
      remainingAfter: Math.max(0, before - t.score),
      checkout,
      // Double / master outnál a tárolt érték a kiszálló nyílra dobott nyilak száma; straight outnál nincs duplázás.
      doubleDarts: i.outMode === 'STRAIGHT' ? null : (t.checkoutAttempts ?? null),
    }
    engine.visit(event)
    if (checkout) {
      engine.legEnd({ matchId: i.matchId, legId: t.legId, legNumber: event.legNumber, winnerTeamId: t.teamId, winnerPlayerId: t.playerId })
    }
  }
  return engine
}