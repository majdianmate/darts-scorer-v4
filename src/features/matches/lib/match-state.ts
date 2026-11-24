import type { MatchDetail, MatchLeg, MatchTeamItem } from '../types/match.types'
import { progress } from './match-progress'
import { x01Config } from './match-view'

export interface TeamStanding {
  teamId: string
  /** Megnyert legek az aktuális szettben (szett nélkül: összesen). */
  legsWon: number
  /** Megnyert szettek. */
  setsWon: number
  /** Hátralévő pont az aktuális legben. */
  remaining: number
}

/** Az aktuális leg: a legutolsó még nem befejezett, különben az utolsó. */
export function currentLeg(m: MatchDetail): MatchLeg | null {
  const open = [...m.legs].reverse().find((l) => !l.endedAt)
  return open ?? m.legs[m.legs.length - 1] ?? null
}

/** Hány leg kell a nyeréshez (szettnél: egy szetten belül). */
export const legsToWin = (m: Pick<MatchDetail, 'matchFormat' | 'numberOfLegs'>) =>
  m.matchFormat === 'FIRST_TO' ? m.numberOfLegs : Math.ceil(m.numberOfLegs / 2)

/** Ki dob most: a beállított csapat, ennek híján a kezdő csapat (null, ha még nincs eldöntve). */
export const currentTeamId = (m: Pick<MatchDetail, 'currentTeamId' | 'startingTeamId'>): string | null => m.currentTeamId ?? m.startingTeamId ?? null

/** A csapat soron következő dobója: a beállított, ennek híján az első. */
export const currentPlayerId = (t: MatchTeamItem): string | null =>
  t.currentPlayerId && t.players.some((p) => p.id === t.currentPlayerId) ? t.currentPlayerId : (t.players[0]?.id ?? null)

/** Az állás: megnyert legek / szettek és a hátralévő pont (kezdőpont − az aktuális leg körei). */
export function standings(m: MatchDetail): Map<string, TeamStanding> {
  const start = x01Config(m.gameConfig).startingScore
  const leg = currentLeg(m)
  const prog = progress(m.legs, legsToWin(m), m.setsToWin)
  const out = new Map<string, TeamStanding>()
  for (const t of m.teams) {
    const scored = leg ? m.turns.filter((x) => x.teamId === t.id && x.legId === leg.id).reduce((s, x) => s + x.score, 0) : 0
    out.set(t.id, {
      teamId: t.id,
      legsWon: prog.legsInSet.get(t.id) ?? 0,
      setsWon: prog.setsWon.get(t.id) ?? 0,
      remaining: Math.max(0, start - scored),
    })
  }
  return out
}