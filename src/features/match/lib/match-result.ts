import { explainElo, type EloExplanation } from './elo'
import type { TurnRow } from './history'
import type { MatchView, PlayerView, TeamView } from './match-view'
import type { StatsView } from './stats/stat-set'
import type { MatchStatsView } from './stats/engine'

export interface Person {
  p: PlayerView
  team: TeamView
  s: StatsView | undefined
}

export interface EloRow {
  person: Person
  before: number
  after: number
  delta: number
}

export interface ResultData {
  winner: TeamView
  /** A legek győztesei sorrendben. */
  legWinners: string[]
  /** A fő eredmény csapatonként: szettes meccsnél a szettek, különben a legek. */
  mainScore: Record<string, number>
  unit: 'sets' | 'legs'
  /** "1h 5m" / "42 min"; null, ha a meccs még nem ért véget. */
  duration: string | null
  people: Person[]
  bestCheckout: { score: number; person: Person } | null
  best: {
    average: { person: Person; value: number } | null
    highest: { person: Person; value: number } | null
    maxes: { person: Person; value: number } | null
    lead: { team: TeamView; value: number } | null
  }
  /** A meccsen mért átlag szerint csökkenő. */
  ranking: { person: Person; avg: number }[]
  /** ELO-változás szerint csökkenő; üres, ha a meccs nem rangsorolt. */
  eloRows: EloRow[]
  explained: Map<string, EloExplanation>
}

const top = <T,>(items: T[], value: (x: T) => number | null) =>
  items.reduce<{ item: T; v: number } | null>((best, x) => {
    const v = value(x)
    return v !== null && (!best || v > best.v) ? { item: x, v } : best
  }, null)

export const fmtDuration = (startedAt: string, endedAt: string | null): string | null => {
  if (!endedAt) return null
  const minutes = Math.max(0, Math.round((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 60000))
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes} min`
}

/** A lezárt meccs összegzése: győztes, kiemelések, ranglista és az ELO részletezése (a körökből és a statisztikából). Nincs győztes → null. */
export function buildResult(m: MatchView, rows: TurnRow[], stats: MatchStatsView): ResultData | null {
  const winner = m.teams.find((t) => t.id === m.winnerTeamId)
  if (!winner) return null

  const legWinners = rows.filter((r) => r.checkout).map((r) => r.teamId)
  const legsOf = (id: string) => legWinners.filter((w) => w === id).length
  const unit = m.structure.setsToWin !== null ? 'sets' : 'legs'
  const mainScore = Object.fromEntries(m.teams.map((t) => [t.id, unit === 'sets' ? (m.state?.teams.find((x) => x.id === t.id)?.sets ?? 0) : legsOf(t.id)]))

  const people: Person[] = m.teams.flatMap((t) => t.players.map((p) => ({ p, team: t, s: stats.players[p.id] })))

  // Legjobb kiszálló: a leget záró kör pontja
  let bestCheckout: ResultData['bestCheckout'] = null
  for (const r of rows) {
    if (!r.checkout || r.forced || (bestCheckout && r.score <= bestCheckout.score)) continue
    const person = people.find((x) => x.p.id === r.playerId)
    if (person) bestCheckout = { score: r.score, person }
  }

  const avg = top(people, (x) => (x.s && x.s.darts.darts > 0 ? x.s.average : null))
  const high = top(people, (x) => (x.s && x.s.highest > 0 ? x.s.highest : null))
  const maxes = top(people, (x) => (x.s && x.s.buckets.n180 > 0 ? x.s.buckets.n180 : null))
  const lead = top(m.teams, (t) => {
    const v = stats.teams[t.id]?.largestLead ?? 0
    return v > 0 ? v : null
  })

  const ranking = people
    .flatMap((person) => (person.s && person.s.darts.darts > 0 ? [{ person, avg: person.s.average }] : []))
    .sort((a, b) => b.avg - a.avg)

  const eloRows = people
    .flatMap((person) => (person.p.eloBefore != null && person.p.eloAfter != null ? [{ person, before: person.p.eloBefore, after: person.p.eloAfter, delta: person.p.eloAfter - person.p.eloBefore }] : []))
    .sort((a, b) => b.delta - a.delta)

  // ELO-részletezés: ugyanaz a számítás, mint a szerveren (a vendégek nincsenek benne)
  const zero = { points: 0, darts: 0, checkouts: 0 }
  const per = new Map<string, { points: number; darts: number; checkouts: number }>()
  const bump = (id: string) => {
    const s = per.get(id) ?? { ...zero }
    per.set(id, s)
    return s
  }
  for (const r of rows) {
    if (r.forced) continue
    const s = bump(r.playerId)
    s.points += r.score
    s.darts += r.dartsThrown
    if (r.checkout) s.checkouts += 1
  }
  const explained =
    eloRows.length > 0
      ? explainElo({
          teams: m.teams.map((t) => ({
            id: t.id,
            legsWon: legsOf(t.id),
            players: t.players.flatMap((p) =>
              p.eloBefore != null && p.eloAfter != null ? [{ id: p.id, userId: p.userId ?? p.id, elo: p.eloBefore, after: p.eloAfter, shield: p.eloShield, ...(per.get(p.id) ?? zero) }] : [],
            ),
          })),
          legWinners,
          winnerTeamId: winner.id,
        })
      : new Map<string, EloExplanation>()

  return {
    winner,
    legWinners,
    mainScore,
    unit,
    duration: fmtDuration(m.startedAt, m.endedAt),
    people,
    bestCheckout,
    best: {
      average: avg && { person: avg.item, value: avg.v },
      highest: high && { person: high.item, value: high.v },
      maxes: maxes && { person: maxes.item, value: maxes.v },
      lead: lead && { team: lead.item, value: lead.v },
    },
    ranking,
    eloRows,
    explained,
  }
}