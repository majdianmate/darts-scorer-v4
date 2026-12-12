/** ELO-beállítások: itt hangolható az egész rendszer. */
export const ELO = {
  START: 1000,
  FLOOR: 100,
  /** A meccs győztesének nagy tétje. */
  K_MATCH: 24,
  /** Minden leg külön kis tét. */
  K_LEG: 4,
  /** Csapaton belüli elosztás: dobott átlag és kiszállások súlya. */
  C_AVG: 40,
  C_CHECKOUT: 12,
  /** Új játékosok gyorsabban mozognak. */
  NEWBIE_GAMES: 10,
  NEWBIE_FACTOR: 1.5,
} as const

export interface EloPlayer {
  id: string // match_players.id
  userId: string
  elo: number
  /** Eddigi rangsorolt meccsei (kezdő-szorzóhoz). Ha hiányzik, az `after`-ből következtet a szorzóra. */
  games?: number
  points: number // dobott pontok (a kényszerített körök nélkül)
  darts: number // dobott nyilak
  checkouts: number // ennyi legen ő zárt
  /** A ténylegesen kiszámolt új érték (csak a magyarázathoz: ebből derül ki a kezdő-szorzó, ha a `games` ismeretlen). */
  after?: number
  /** ELO Shield: ha a játékos vesztene, az ELO-ja nem csökken (a nyereséget nem érinti). */
  shield?: boolean
}
export interface EloTeam { id: string; legsWon: number; players: EloPlayer[] }
export interface EloInput { teams: EloTeam[]; legWinners: string[]; winnerTeamId: string }
export interface EloResult { playerId: string; userId: string; before: number; after: number }

const expected = (a: number, b: number) => 1 / (1 + 10 ** ((b - a) / 400))
const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)

/** A számítás részletes eredménye játékosonként (a computeElo és az explainElo közös magja). */
interface Detail {
  player: EloPlayer
  teamId: string
  won: boolean
  /** A meccs eredményéből jövő rész (csapatszinten, minden tagnak ugyanaz). */
  match: number
  /** A legek eredményéből jövő rész. */
  legs: number
  /** A csapaton belüli korrekció az átlag szerint. */
  average: number
  /** A csapaton belüli korrekció a kiszállások szerint. */
  checkouts: number
  /** Kezdő-szorzó (1 vagy NEWBIE_FACTOR). */
  k: number
  /** A kiszámolt új érték (pajzs esetén a veszteség nélkül). */
  after: number
  /** Az ELO Shield által megmentett pontok (0, ha nincs pajzs vagy nem veszített volna). */
  shieldSaved: number
  info: { avg: number; teamAvg: number; checkouts: number; teamCheckouts: number; legsWon: number; legsPlayed: number; opponents: number }
}

const clampRound = (x: number) => Math.max(ELO.FLOOR, Math.round(x))

function compute({ teams, legWinners, winnerTeamId }: EloInput): Detail[] {
  const rated = teams.filter((t) => t.players.length > 0)
  if (rated.length < 2) return []

  const rating = new Map(rated.map((t) => [t.id, mean(t.players.map((p) => p.elo))]))
  const allPoints = rated.flatMap((t) => t.players).reduce((s, p) => s + p.points, 0)
  const allDarts = rated.flatMap((t) => t.players).reduce((s, p) => s + p.darts, 0)
  const matchAvg = allDarts > 0 ? (allPoints / allDarts) * 3 : 0

  const out: Detail[] = []
  for (const a of rated) {
    let matchPart = 0
    let legPart = 0
    for (const b of rated) {
      if (a.id === b.id) continue
      const e = expected(rating.get(a.id) ?? ELO.START, rating.get(b.id) ?? ELO.START)
      const s = a.id === winnerTeamId ? 1 : b.id === winnerTeamId ? 0 : a.legsWon > b.legsWon ? 1 : a.legsWon < b.legsWon ? 0 : 0.5
      const pair = legWinners.filter((w) => w === a.id || w === b.id)
      const wins = pair.filter((w) => w === a.id).length
      matchPart += ELO.K_MATCH * (s - e)
      legPart += ELO.K_LEG * (wins - pair.length * e)
    }
    matchPart /= rated.length - 1
    legPart /= rated.length - 1

    // Csapaton belüli, nullaösszegű korrekció: ki húzta a csapatot.
    const avgOf = (p: EloPlayer) => (p.darts > 0 && matchAvg > 0 ? (p.points / p.darts) * 3 / matchAvg : 1)
    const zMean = mean(a.players.map(avgOf))
    const coTotal = a.players.reduce((s, p) => s + p.checkouts, 0)

    for (const p of a.players) {
      const coShare = coTotal > 0 ? p.checkouts / coTotal - 1 / a.players.length : 0
      const average = ELO.C_AVG * (avgOf(p) - zMean)
      const checkouts = ELO.C_CHECKOUT * coShare
      const raw = matchPart + legPart + average + checkouts

      let k = 1
      if (p.games !== undefined) k = p.games < ELO.NEWBIE_GAMES ? ELO.NEWBIE_FACTOR : 1
      else if (p.after !== undefined && clampRound(p.elo + raw) !== p.after && clampRound(p.elo + raw * ELO.NEWBIE_FACTOR) === p.after) k = ELO.NEWBIE_FACTOR

      const computed = clampRound(p.elo + raw * k)
      const shielded = p.shield === true && computed < p.elo
      out.push({
        player: p,
        teamId: a.id,
        won: a.id === winnerTeamId,
        match: matchPart,
        legs: legPart,
        average,
        checkouts,
        k,
        after: shielded ? p.elo : computed,
        shieldSaved: shielded ? p.elo - computed : 0,
        info: {
          avg: p.darts > 0 ? (p.points / p.darts) * 3 : 0,
          teamAvg: zMean * matchAvg,
          checkouts: p.checkouts,
          teamCheckouts: coTotal,
          legsWon: a.legsWon,
          legsPlayed: legWinners.length,
          opponents: rated.length - 1,
        },
      })
    }
  }
  return out
}

/**
 * Meccs + leg ELO: ΔR = K_meccs·(S−E) + K_leg·Σ(S_leg−E), csapatonként párosával az ellenfelekkel.
 * A 3–0 (nettó +3) kevesebbet ér, mint az 5–1 (+4), és többet, mint a 3–2 (+1).
 * Csak regisztrált játékosok számítanak (a vendégek nincsenek a bemenetben); ha nincs legalább két ilyen csapat → nincs ELO.
 * ELO Shield (`shield`): ha a játékos vesztene, az ELO-ja változatlan marad.
 */
export function computeElo(input: EloInput): EloResult[] {
  return compute(input).map((d) => ({ playerId: d.player.id, userId: d.player.userId, before: d.player.elo, after: d.after }))
}

export type EloPartKey = 'match' | 'legs' | 'average' | 'checkouts' | 'newbie' | 'floor' | 'shield' | 'rounding'

export interface EloPart {
  key: EloPartKey
  /** Ennyi pontot hozott / vitt (tizedesekkel). A részek összege pontosan a végső változás. */
  value: number
}

export interface EloExplanation {
  playerId: string
  before: number
  after: number
  /** A játékos csapata nyerte a meccset. */
  won: boolean
  parts: EloPart[]
  /** A kijelzéshez: a részek mögötti adatok. */
  info: Detail['info']
}

/**
 * A változás részletezése: mire kapott / vesztett pontot a játékos (meccs, legek, átlag, kiszállások, kezdő-bónusz,
 * alsó határ, kerekítés). Ugyanazt a számítást használja, mint a computeElo, ezért a részek összege a tényleges változás.
 * Ha a játékosnál meg van adva az `after`, az számít a végeredménynek (ekkor az esetleges eltérés a "rounding" sorba kerül).
 */
export function explainElo(input: EloInput): Map<string, EloExplanation> {
  const result = new Map<string, EloExplanation>()
  for (const d of compute(input)) {
    const before = d.player.elo
    const raw = d.match + d.legs + d.average + d.checkouts
    const unrounded = before + raw * d.k
    const floorAdj = Math.round(unrounded) < ELO.FLOOR ? ELO.FLOOR - unrounded : 0
    const after = d.player.after ?? d.after
    const known = raw * d.k + floorAdj + d.shieldSaved
    const parts: EloPart[] = [
      { key: 'match', value: d.match },
      { key: 'legs', value: d.legs },
      { key: 'average', value: d.average },
      { key: 'checkouts', value: d.checkouts },
    ]
    if (d.k !== 1) parts.push({ key: 'newbie', value: raw * (d.k - 1) })
    if (floorAdj > 0) parts.push({ key: 'floor', value: floorAdj })
    if (d.shieldSaved > 0) parts.push({ key: 'shield', value: d.shieldSaved })
    const rounding = after - before - known
    if (Math.abs(rounding) > 1e-9) parts.push({ key: 'rounding', value: rounding })
    result.set(d.player.id, { playerId: d.player.id, before, after, won: d.won, parts, info: d.info })
  }
  return result
}