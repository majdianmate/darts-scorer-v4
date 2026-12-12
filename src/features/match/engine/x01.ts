import { dartPoints, isValidDart, type Dart } from './dart'
import { canCheckout, isFinishingDart, isPossibleVisitScore, minCheckoutDarts, type OutMode } from './checkout'
import { legsToWin, type MatchStructure } from './structure'

/**
 * X01 szabálymotor: TISZTA függvények, nincs adatbázis, idő vagy véletlen. A meccs állapota egyetlen JSON
 * (`X01State`), amit minden kör UTÁN elmentünk (`turns.state_after`): visszavonás = az előző kör állapota.
 */

export interface X01Config {
  startingScore: number
  inMode: 'STRAIGHT' | 'DOUBLE'
  outMode: OutMode
}   

export interface TeamState {
  id: string
  /** A játékosok id-ja dobási sorrendben. */
  players: string[]
  /** Melyik játékos dob legközelebb a csapatból. */
  cursor: number
  remaining: number
  /** Double in-nél: beszállt-e már az aktuális legben. */
  entered: boolean
  /** Megnyert legek az aktuális szettben (szett nélkül: az egész meccsen). */
  legs: number
  sets: number
}

export interface X01State {
  /** Az utolsó kör sorszáma (= turns.seq); 0 = még nem dobtak. */
  version: number
  status: 'ONGOING' | 'ENDED'
  winnerTeamId: string | null
  legNumber: number
  setNumber: number
  legStarterId: string
  currentTeamId: string
  currentPlayerId: string
  teams: TeamState[]
}

/** Egy kör bemenete. `darts` nélkül csak az összpont ismert (total bevitel). */
export interface VisitInput {
  score: number
  darts?: Dart[]
  /** Total bevitelnél a kiszállásnál: hány nyíllal ment (alapból 3). */
  dartsThrown?: number
}

export interface VisitOutcome {
  teamId: string
  playerId: string
  /** A leghez ténylegesen beszámított pont (bust / nem beszállt kör: 0). */
  scored: number
  /** A bevitt pont, ahogy a játékos megadta. */
  entered: number
  dartsThrown: number
  bust: boolean
  remainingBefore: number
  remainingAfter: number
  checkout: boolean
  legWon: boolean
  setWon: boolean
  matchWon: boolean
}

export type VisitResult = { ok: true; state: X01State; visit: VisitOutcome } | { ok: false; problem: string }

const fail = (problem: string): VisitResult => ({ ok: false, problem })

/** Kezdőállapot. A `startingTeamId` az első leg kezdője. */
export function initialState(
  teams: { id: string; players: string[] }[],
  startingTeamId: string,
  config: Pick<X01Config, 'startingScore'>,
): X01State {
  if (teams.length < 2) throw new Error('At least two teams are needed.')
  if (teams.some((t) => t.players.length === 0)) throw new Error('Every team needs a player.')
  const starter = teams.find((t) => t.id === startingTeamId)
  if (!starter) throw new Error('Unknown starting team.')
  return {
    version: 0,
    status: 'ONGOING',
    winnerTeamId: null,
    legNumber: 1,
    setNumber: 1,
    legStarterId: starter.id,
    currentTeamId: starter.id,
    currentPlayerId: starter.players[0]!,
    teams: teams.map((t) => ({ id: t.id, players: [...t.players], cursor: 0, remaining: config.startingScore, entered: false, legs: 0, sets: 0 })),
  }
}

interface Played {
  counted: number
  bust: boolean
  finished: boolean
  entered: boolean
  dartsThrown: number
}

/** A kör kiértékelése a szabályok szerint (nyilanként, ha ismertek a nyilak). `string` = hiba. */
function play(team: TeamState, input: VisitInput, cfg: X01Config): Played | string {
  const { darts } = input
  const out = cfg.outMode

  if (!darts) {
    if (!Number.isInteger(input.score) || input.score < 0 || input.score > 180) return 'The score must be between 0 and 180.'
    if (!isPossibleVisitScore(input.score)) return `${input.score} is not possible with three darts.`
    if (cfg.inMode === 'DOUBLE' && !team.entered) return 'Double in is on: enter the darts.'

    const after = team.remaining - input.score
    const dartsThrown = input.dartsThrown ?? 3
    if (!Number.isInteger(dartsThrown) || dartsThrown < 1 || dartsThrown > 3) return 'A visit has 1 to 3 darts.'

    if (after < 0 || (after === 1 && out !== 'STRAIGHT')) return { counted: 0, bust: true, finished: false, entered: true, dartsThrown: 3 }
    if (after === 0) {
      if (!canCheckout(team.remaining, out)) return { counted: 0, bust: true, finished: false, entered: true, dartsThrown: 3 }
      const min = minCheckoutDarts(team.remaining, out)!
      if (dartsThrown < min) return `${team.remaining} can't be checked out with ${dartsThrown} dart${dartsThrown === 1 ? '' : 's'}.`
      return { counted: input.score, bust: false, finished: true, entered: true, dartsThrown }
    }
    if (dartsThrown !== 3) return 'Enter all three darts unless the leg is finished.'
    return { counted: input.score, bust: false, finished: false, entered: true, dartsThrown: 3 }
  }

  if (darts.length < 1 || darts.length > 3) return 'A visit has 1 to 3 darts.'
  if (!darts.every(isValidDart)) return 'Invalid dart.'
  if (darts.reduce((s, d) => s + dartPoints(d), 0) !== input.score) return 'The darts and the total do not match.'

  let left = team.remaining
  let entered = team.entered || cfg.inMode === 'STRAIGHT'
  let counted = 0
  for (const [i, d] of darts.entries()) {
    const n = i + 1
    if (!entered) {
      if (d.mult !== 'D') continue // beszállás előtt a nyíl nem számít
      entered = true
    }
    const pts = dartPoints(d)
    const after = left - pts
    const last = n === darts.length
    if (after < 0 || (after === 1 && out !== 'STRAIGHT')) {
      return { counted: 0, bust: true, finished: false, entered, dartsThrown: n }
    }
    if (after === 0) {
      if (!isFinishingDart(d, out)) return { counted: 0, bust: true, finished: false, entered, dartsThrown: n }
      if (!last) return 'The leg is already finished: there are darts after the finish.'
      return { counted: counted + pts, bust: false, finished: true, entered, dartsThrown: n }
    }
    left = after
    counted += pts
  }
  if (darts.length < 3) return 'Enter all three darts unless the leg is finished.'
  return { counted, bust: false, finished: false, entered, dartsThrown: 3 }
}

/**
 * Egy kör alkalmazása. Visszaadja az új állapotot (az eredeti nem változik) és a kör kimenetelét,
 * vagy hibát, ha a bevitel szabálytalan. A leg / szett / meccs vége és a következő dobó is itt dől el.
 */
export function applyVisit(state: X01State, cfg: X01Config, structure: MatchStructure, input: VisitInput): VisitResult {
  if (state.status !== 'ONGOING') return fail('The match is already over.')

  const idx = state.teams.findIndex((t) => t.id === state.currentTeamId)
  const team = state.teams[idx]
  if (!team) return fail('Unknown team.')

  const played = play(team, input, cfg)
  if (typeof played === 'string') return fail(played)

  const teams = state.teams.map((t) => ({ ...t }))
  const me = teams[idx]!
  const playerId = me.players[me.cursor % me.players.length]!
  const remainingBefore = me.remaining

  me.remaining = remainingBefore - played.counted
  me.entered = played.entered
  me.cursor = (me.cursor + 1) % me.players.length

  const next: X01State = { ...state, version: state.version + 1, teams }
  let legWon = false
  let setWon = false
  let matchWon = false

  if (played.finished) {
    legWon = true
    me.legs += 1
    if (me.legs >= legsToWin(structure)) {
      if (structure.setsToWin === null) {
        matchWon = true
      } else {
        setWon = true
        me.sets += 1
        for (const t of teams) t.legs = 0
        if (me.sets >= structure.setsToWin) matchWon = true
      }
    }

    if (matchWon) {
      next.status = 'ENDED'
      next.winnerTeamId = me.id
      next.currentTeamId = me.id
      next.currentPlayerId = playerId
    } else {
      // Új leg: a kezdő csapat forog, mindenki újra a kezdőpontról indul
      const starterIdx = (teams.findIndex((t) => t.id === state.legStarterId) + 1) % teams.length
      const starter = teams[starterIdx]!
      for (const t of teams) {
        t.remaining = cfg.startingScore
        t.entered = false
      }
      next.legNumber = state.legNumber + 1
      next.setNumber = setWon ? state.setNumber + 1 : state.setNumber
      next.legStarterId = starter.id
      next.currentTeamId = starter.id
      next.currentPlayerId = starter.players[starter.cursor % starter.players.length]!
    }
  } else {
    const nextTeam = teams[(idx + 1) % teams.length]!
    next.currentTeamId = nextTeam.id
    next.currentPlayerId = nextTeam.players[nextTeam.cursor % nextTeam.players.length]!
  }

  return {
    ok: true,
    state: next,
    visit: {
      teamId: me.id,
      playerId,
      scored: played.counted,
      entered: input.score,
      dartsThrown: played.dartsThrown,
      bust: played.bust,
      remainingBefore,
      remainingAfter: me.remaining,
      checkout: played.finished,
      legWon,
      setWon,
      matchWon,
    },
  }
}