import type { MatchDetail } from '../types/match.types'
import { x01Config } from './match-view'
import type { DartEntry, Mult } from './visit-input'

/** Egy dart rövid alakja: S5, D16, T20 (0 = mellé). */
export const fmtDart = (d: { value: number; mult: Mult }) => (d.value === 0 ? '–' : `${d.mult}${d.value}`)

const TIME = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
export const fmtTime = (d: Date) => TIME.format(d)

/** Egy kör minden adata a története nézethez. */
export interface TurnRow {
  id: string
  legId: string
  legNumber: number
  /** A csapat hányadik köre az adott legben (1-től). */
  visit: number
  teamId: string
  playerId: string
  playerName: string
  score: number
  before: number
  after: number
  darts: DartEntry[] | null
  dartsThrown: number
  forced: boolean
  checkout: boolean
  at: Date
}

export function turnRows(m: MatchDetail): TurnRow[] {
  const start = x01Config(m.gameConfig).startingScore
  const legNo = new Map(m.legs.map((l) => [l.id, l.number]))
  const names = new Map(m.teams.flatMap((t) => t.players.map((p) => [p.id, p.name] as const)))
  const scored = new Map<string, number>()
  const visits = new Map<string, number>()

  return m.turns.map((t) => {
    const key = `${t.legId}:${t.teamId}`
    const before = Math.max(0, start - (scored.get(key) ?? 0))
    scored.set(key, (scored.get(key) ?? 0) + t.score)
    const visit = (visits.get(key) ?? 0) + 1
    visits.set(key, visit)
    return {
      id: t.id,
      legId: t.legId,
      legNumber: legNo.get(t.legId) ?? 0,
      visit,
      teamId: t.teamId,
      playerId: t.playerId,
      playerName: names.get(t.playerId) ?? '?',
      score: t.score,
      before,
      after: Math.max(0, before - t.score),
      darts: Array.isArray(t.darts) ? (t.darts as unknown as DartEntry[]) : null,
      dartsThrown: t.dartsThrown,
      forced: t.forced,
      checkout: before - t.score <= 0,
      at: new Date(t.createdAt),
    }
  })
}