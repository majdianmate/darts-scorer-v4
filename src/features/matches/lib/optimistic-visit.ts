import type { SubmitVisitInput } from '../schemas/visit.schemas'
import type { MatchDetail } from '../types/match.types'
import { maxFinishDarts } from './checkout'
import { x01Config } from './match-view'
import { MatchStatsEngine } from './stats/engine'
import type { VisitEvent } from './stats/events'
import { finishAttempts } from './stats/finish'
import { replayStats } from './stats/replay'
import { MULT_VALUE, scoreProblem } from './visit-input'

type TurnItem = MatchDetail['turns'][number]

/**
 * A kör azonnali (optimista) alkalmazása a gyorsítótárazott meccsen, ugyanazzal a logikával, mint a szerveren.
 * Null, ha nem jósolható meg biztosan (checkout / leg vége, első kör bull-offnál, hibás kör): ilyenkor a szerver válaszát várjuk.
 */
export function applyVisit(m: MatchDetail, input: SubmitVisitInput): MatchDetail | null {
  if (m.status !== 'ONGOING') return null
  const cfg = x01Config(m.gameConfig)
  const team = m.teams.find((t) => t.id === (m.currentTeamId ?? m.startingTeamId))
  const leg = [...m.legs].reverse().find((l) => !l.endedAt)
  if (!team || !leg) return null
  const player = team.players.find((p) => p.id === team.currentPlayerId) ?? team.players[0]
  if (!player) return null

  const remaining = Math.max(0, cfg.startingScore - m.turns.filter((t) => t.teamId === team.id && t.legId === leg.id).reduce((s, t) => s + t.score, 0))
  const darts = input.mode === 'REMAINING' ? null : input.darts

  let score: number
  if (input.mode === 'FORCE') score = input.value
  else if (input.mode === 'REMAINING') score = remaining - input.value
  else score = darts ? darts.reduce((s, d) => s + d.value * MULT_VALUE[d.mult], 0) : input.value

  if (score < 0 || remaining - score <= 0) return null
  if (input.mode === 'NORMAL' && scoreProblem(score, remaining, cfg.outMode)) return null

  // Checkout próbálkozások (a kiszálló nyílra dobott nyilak): ugyanaz a logika, mint a szerveren
  const aimMult = cfg.outMode === 'MASTER' ? 'T' : 'D'
  let attempts: number | null = null
  if (input.finish && input.mode !== 'FORCE') {
    attempts = cfg.outMode === 'STRAIGHT' ? null : input.finish.doubleAttempts
  } else if (darts?.some((d) => d.aimMult)) {
    attempts = cfg.outMode === 'STRAIGHT' ? null : darts.slice(0, 3).filter((d) => d.aimMult === aimMult).length
  } else if (cfg.askCheckout && cfg.outMode !== 'STRAIGHT' && input.mode !== 'FORCE' && maxFinishDarts(remaining, score, cfg.outMode) === 0) {
    attempts = 0
  }

  const engine = MatchStatsEngine.restore(m, m.stats)
  const event: VisitEvent = {
    matchId: m.id,
    legId: leg.id,
    legNumber: leg.number,
    teamId: team.id,
    playerId: player.id,
    score,
    darts,
    dartsThrown: 3,
    forced: input.mode === 'FORCE',
    startingScore: cfg.startingScore,
    outMode: cfg.outMode,
    remainingBefore: remaining,
    remainingAfter: remaining - score,
    checkout: false,
    doubleDarts: attempts,
  }
  engine.visit(event)

  const order = m.teams.map((t) => t.id)
  const at = team.players.findIndex((p) => p.id === player.id)
  const nextPlayer = team.players[(at + 1) % team.players.length] ?? player

  const turn: TurnItem = {
    id: `optimistic-${m.turns.length}`,
    legId: leg.id,
    teamId: team.id,
    playerId: player.id,
    score,
    darts: darts ? (darts as unknown as TurnItem['darts']) : null,
    dartsThrown: 3,
    forced: input.mode === 'FORCE',
    checkoutAttempts: attempts ?? (darts ? finishAttempts(darts, remaining, cfg.outMode) : 0),
    createdAt: new Date(),
  }

  return {
    ...m,
    currentTeamId: order[(order.indexOf(team.id) + 1) % order.length] ?? team.id,
    stats: engine.snapshot() as unknown as MatchDetail['stats'],
    teams: m.teams.map((t) => (t.id === team.id ? { ...t, currentPlayerId: nextPlayer.id } : t)),
    turns: [...m.turns, turn],
  }
}

/**
 * Az utolsó kör azonnali visszavonása. Null, ha az a kör leget zárt (ilyenkor a szerver dönt a leg / meccs visszanyitásáról).
 */
export function applyUndo(m: MatchDetail): MatchDetail | null {
  const last = m.turns[m.turns.length - 1]
  if (!last) return null
  const leg = m.legs.find((l) => l.id === last.legId)
  if (!leg || leg.endedAt) return null

  const cfg = x01Config(m.gameConfig)
  const turns = m.turns.slice(0, -1)
  const engine = replayStats({ matchId: m.id, roster: m, legs: m.legs, turns, startingScore: cfg.startingScore, outMode: cfg.outMode })

  return {
    ...m,
    turns,
    currentTeamId: last.teamId,
    stats: engine.snapshot() as unknown as MatchDetail['stats'],
    teams: m.teams.map((t) => (t.id === last.teamId ? { ...t, currentPlayerId: last.playerId } : t)),
  }
}