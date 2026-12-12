import type { MatchView } from './match-view'
import type { DartEntry, Mult } from './visit-input'

/** Egy dart rövid alakja: S5, D16, T20 (0 = mellé). */
export const fmtDart = (d: { value: number; mult: Mult }) => (d.value === 0 ? '–' : `${d.mult}${d.value}`)

const TIME = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
export const fmtTime = (d: Date) => TIME.format(d)

/** Egy kör minden adata a története nézethez. */
export interface TurnRow {
  id: string
  /** A leg azonosítója a nézetben: `leg-<sorszám>`. */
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

export const legIdOf = (n: number) => `leg-${n}`

/**
 * A körök nézete. A legek a körökből jönnek: egy leg a kiszálló körrel ér véget (a következő kör már a következő legé),
 * a maradék a kezdőpontból és a leg csapatonkénti pontjaiból számolódik.
 */
export function turnRows(m: Pick<MatchView, 'turns' | 'teams' | 'game'>): TurnRow[] {
  const start = m.game.startingScore
  const names = new Map(m.teams.flatMap((t) => t.players.map((p) => [p.id, p.name] as const)))
  const scored = new Map<string, number>()
  const visits = new Map<string, number>()
  let legNumber = 1

  return m.turns.map((t) => {
    const key = `${legNumber}:${t.teamId}`
    const before = Math.max(0, start - (scored.get(key) ?? 0))
    scored.set(key, (scored.get(key) ?? 0) + t.score)
    const visit = (visits.get(key) ?? 0) + 1
    visits.set(key, visit)
    const checkout = before - t.score <= 0
    const row: TurnRow = {
      id: t.id,
      legId: legIdOf(legNumber),
      legNumber,
      visit,
      teamId: t.teamId,
      playerId: t.playerId,
      playerName: names.get(t.playerId) ?? '?',
      score: t.score,
      before,
      after: Math.max(0, before - t.score),
      darts: t.darts,
      dartsThrown: t.dartsThrown,
      forced: t.forced,
      checkout,
      at: new Date(t.createdAt),
    }
    if (checkout) legNumber += 1
    return row
  })
}