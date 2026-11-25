import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'
import { progress } from '../lib/match-progress'
import { legsToWin } from '../lib/match-state'
import { x01Config } from '../lib/match-view'
import { MatchStatsEngine } from '../lib/stats/engine'
import type { VisitEvent } from '../lib/stats/events'
import { finishAttempts } from '../lib/stats/finish'
import { MULT_VALUE, scoreProblem } from '../lib/visit-input'
import { submitVisitSchema } from '../schemas/visit.schemas'
import { applyMatchElo } from '../server/apply-elo'
import { requireMatchPlayer } from '../server/match-checks'
import { matchDetailSelect } from '../server/match-selects'
import { checkoutIssue, maxFinishDarts } from '../lib/checkout'

/**
 * SUBMIT VISIT: egy kör mentése a dobó csapat / játékos nevében.
 *  - a szerver dönti el, ki dob (currentTeamId ?? startingTeamId, a csapat soron következő játékosa)
 *  - NORMAL: bust / max 180 / double-out ellenőrzéssel · REMAINING: a maradékból számolt pont · FORCE: ellenőrzés nélkül
 *  - checkout próbálkozások (duplára, master outnál triplára dobott nyilak): a felhasználó megadja (`finish`), "dart + target"
 *    módban a célzásból számolódik; ha a maradékból és a pontból következően nem lehetett ilyen nyílra dobni, akkor 0.
 *    Straight outnál és ismeretlen adatnál a régi heurisztika marad.
 *  - a statisztika-motor megkapja a kört (és a leg / meccs végét), az állapota a meccsen tárolódik
 *  - checkoutnál lezárja a leget (szett / meccs végét is), új legnél a kezdő csapat forog
 *  - a meccs végén az ELO is frissül (ugyanabban a tranzakcióban)
 *  - egyébként a következő csapat dob, a csapaton belül a következő játékos jön
 *  - bull-off kezdőnél az első kör hozza létre az 1. leget a kiválasztott csapattal
 */
export const submitVisit = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(submitVisitSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireMatchPlayer(data.matchId, me)

    return prisma.$transaction(async (tx) => {
      const m = await tx.match.findUnique({ where: { id: data.matchId }, select: matchDetailSelect })
      if (!m) throw new ClubError('NOT_FOUND')
      if (m.status !== 'ONGOING') throw new ClubError('MATCH_LOCKED')
      if (m.turns.length !== data.turnCount) throw new ClubError('INVALID_MATCH', 'The match changed in the meantime. Try again.')

      const cfg = x01Config(m.gameConfig)
      const teamId = m.currentTeamId ?? m.startingTeamId
      if (!teamId) throw new ClubError('INVALID_MATCH', 'Tap a team to pick who throws first.')
      const team = m.teams.find((t) => t.id === teamId)
      if (!team) throw new ClubError('INVALID_MATCH')
      const player = team.players.find((p) => p.id === team.currentPlayerId) ?? team.players[0]
      if (!player) throw new ClubError('INVALID_MATCH')

      let leg = [...m.legs].reverse().find((l) => !l.endedAt)
      let legs = m.legs
      if (!leg) {
        if (m.legs.length > 0) throw new ClubError('MATCH_LOCKED')
        // bull-off: az első kör indítja az 1. leget a kiválasztott csapattal
        const first = await tx.leg.create({
          data: { matchId: m.id, number: 1, startingTeamId: teamId },
          select: { id: true, number: true, startingTeamId: true, startedAt: true, endedAt: true, winnerTeamId: true },
        })
        await tx.match.update({ where: { id: m.id }, data: { startingTeamId: teamId } })
        leg = first
        legs = [first]
      }
      const legId = leg.id

      const scoredSoFar = m.turns.filter((t) => t.teamId === teamId && t.legId === legId).reduce((s, t) => s + t.score, 0)
      const remaining = Math.max(0, cfg.startingScore - scoredSoFar)

      // A kör pontja és ellenőrzése
      let score: number
      let dartsThrown = 3
      const darts = data.mode === 'REMAINING' ? null : data.darts

      if (data.mode === 'FORCE') {
        score = data.value
      } else if (data.mode === 'REMAINING') {
        const n = data.value
        if (n > remaining) throw new ClubError('INVALID_MATCH', `Remaining can't be more than ${remaining}.`)
        if (cfg.outMode !== 'STRAIGHT' && n === 1) throw new ClubError('INVALID_MATCH', "Can't have 1 left.")
        score = remaining - n
      } else {
        if (darts) {
          for (const d of darts) {
            if ((d.value > 20 && d.value !== 25) || (d.value === 25 && d.mult === 'T')) throw new ClubError('INVALID_MATCH', 'Invalid dart.')
          }
          score = darts.reduce((s, d) => s + d.value * MULT_VALUE[d.mult], 0)
          if (score !== data.value) throw new ClubError('INVALID_MATCH', 'The darts and the total do not match.')
        } else {
          score = data.value
        }
        const problem = scoreProblem(score, remaining, cfg.outMode)
        if (problem) throw new ClubError('INVALID_MATCH', problem)

        // Checkout: ha ismerjük a nyilakat, a záró nyílnak a szabálynak megfelelőnek kell lennie
        if (darts && remaining - score === 0) {
          let left = remaining
          for (const [i, d] of darts.entries()) {
            left -= d.value * MULT_VALUE[d.mult]
            if (left === 0) {
              dartsThrown = i + 1
              const okFinish = cfg.outMode === 'STRAIGHT' || d.mult === 'D' || (cfg.outMode === 'MASTER' && d.mult === 'T')
              if (!okFinish) throw new ClubError('INVALID_MATCH', cfg.outMode === 'MASTER' ? 'Finish with a double or a treble.' : 'Finish with a double.')
              break
            }
          }
        }
      }

      const finished = remaining - score <= 0

      // Checkout próbálkozások: a kiszálló nyílra (double outnál dupla, master outnál tripla) dobott nyilak száma
      const aimMult = cfg.outMode === 'MASTER' ? 'T' : 'D'
      let attempts: number | null = null
      const fin = data.finish
      if (fin && data.mode !== 'FORCE') {
        if (finished) {
          // double outnál a záró nyíl dupla, így legalább egy nyíl ment duplára; master outnál a lábat dupla is zárhatja (0 tripla)
          if (cfg.outMode === 'DOUBLE' && fin.doubleAttempts < 1) throw new ClubError('INVALID_MATCH', 'A checkout needs at least one dart at the double.')
          if (!darts) {
            // total mód: a nyilak száma is kell, és a kombinációnak lehetségesnek kell lennie
            if (fin.dartsThrown === undefined) throw new ClubError('INVALID_MATCH', 'How many darts did you throw?')
            const issue = checkoutIssue(remaining, fin.dartsThrown, fin.doubleAttempts, cfg.outMode)
            if (issue) throw new ClubError('INVALID_MATCH', issue)
            dartsThrown = fin.dartsThrown
          } else if (fin.doubleAttempts > dartsThrown) {
            throw new ClubError('INVALID_MATCH', 'More finish darts than darts thrown.')
          }
        } else {
          const max = maxFinishDarts(remaining, score, cfg.outMode)
          if (fin.doubleAttempts > max) throw new ClubError('INVALID_MATCH', `That many darts at the ${cfg.outMode === 'MASTER' ? 'treble' : 'double'} weren't possible.`)
        }
        attempts = cfg.outMode === 'STRAIGHT' ? null : fin.doubleAttempts
      } else if (darts?.some((d) => d.aimMult)) {
        // "dart + target": a célzott nyilak közül a kiszálló nyílra (D / T) célzottak
        attempts = cfg.outMode === 'STRAIGHT' ? null : darts.slice(0, dartsThrown).filter((d) => d.aimMult === aimMult).length
      } else if (cfg.askCheckout && cfg.outMode !== 'STRAIGHT' && !finished && data.mode !== 'FORCE' && maxFinishDarts(remaining, score, cfg.outMode) === 0) {
        // nem lehetett a kiszálló nyílra dobni: nincs mit kérdezni, a próbálkozás 0
        attempts = 0
      }

      // ACTION
      await tx.turn.create({
        data: {
          matchId: m.id,
          legId,
          teamId,
          playerId: player.id,
          score,
          dartsThrown,
          checkoutAttempts: attempts ?? (darts ? finishAttempts(darts, remaining, cfg.outMode) : 0),
          forced: data.mode === 'FORCE',
          darts: darts ?? undefined,
        },
      })

      // Statisztika: a motor megkapja a kört
      const engine = MatchStatsEngine.restore(m, m.stats)
      const event: VisitEvent = {
        matchId: m.id,
        legId,
        legNumber: leg.number,
        teamId,
        playerId: player.id,
        score,
        darts,
        dartsThrown,
        forced: data.mode === 'FORCE',
        startingScore: cfg.startingScore,
        outMode: cfg.outMode,
        remainingBefore: remaining,
        remainingAfter: Math.max(0, remaining - score),
        checkout: finished,
        doubleDarts: attempts,
      }
      engine.visit(event)
      const stats = () => engine.snapshot() as unknown as Prisma.InputJsonObject

      // A csapaton belül a következő játékos jön
      const at = team.players.findIndex((p) => p.id === player.id)
      const nextPlayer = team.players[(at + 1) % team.players.length] ?? player
      await tx.matchTeam.update({ where: { id: team.id }, data: { currentPlayerId: nextPlayer.id } })

      const order = m.teams.map((t) => t.id)

      if (!finished) {
        const next = order[(order.indexOf(teamId) + 1) % order.length] ?? teamId
        await tx.match.update({ where: { id: m.id }, data: { currentTeamId: next, stats: stats() } })
        return { ended: false }
      }

      // Leg vége
      const now = new Date()
      await tx.leg.update({ where: { id: legId }, data: { endedAt: now, winnerTeamId: teamId } })
      engine.legEnd({ matchId: m.id, legId, legNumber: leg.number, winnerTeamId: teamId, winnerPlayerId: player.id })
      const after = legs.map((l) => (l.id === legId ? { ...l, winnerTeamId: teamId } : l))
      const prog = progress(after, legsToWin(m), m.setsToWin)

      // Meccs vége: lezárás + ELO
      if (prog.winnerTeamId) {
        engine.matchEnd({
          matchId: m.id,
          winnerTeamId: prog.winnerTeamId,
          teams: m.teams.map((t) => ({ teamId: t.id, players: t.players.map((p) => ({ playerId: p.id, userId: p.userId })) })),
        })
        await tx.match.update({ where: { id: m.id }, data: { status: 'ENDED', endedAt: now, winnerTeamId: prog.winnerTeamId, stats: stats() } })
        await applyMatchElo(tx, m.id)
        return { ended: true }
      }

      // Új leg: a kezdő csapat forog
      const starter = order[(order.indexOf(leg.startingTeamId) + 1) % order.length] ?? teamId
      await tx.leg.create({ data: { matchId: m.id, number: leg.number + 1, startingTeamId: starter } })
      await tx.match.update({ where: { id: m.id }, data: { currentTeamId: starter, stats: stats() } })
      return { ended: false }
    })
  })