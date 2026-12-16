import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { authed } from '#/features/clubs/server/authed'
import { ENGINES } from '../engine/engines'
import type { X01State } from '../engine/x01'
import { MatchError } from '../errors/match-error'
import { id } from '../schemas/primitives'
import { applyMatchElo } from '../server/apply-elo'
import { requireMatchAccess } from '../server/match-access'
import {
  headSelect,
  toHead,
  toTurnRow,
  turnSelect,
} from '../server/match-select'
import { parseSettings } from '../settings/stored'
import { settleMatchBets } from '#/features/bets/server/settle-bets'
import { applyMatchRewards } from '#/features/wallet/server/match-rewards'
import { awardMatchXp } from '#/features/darts-pass/server/pass-xp'
import { awardCheckoutCard  } from '#/features/checkout_cards/server/award-checkout-cards'
import type {CardAward} from '#/features/checkout_cards/server/award-checkout-cards';

const mult = z.enum(['S', 'D', 'T'])
const dart = z.object({
  value: z.number().int().min(0).max(25),
  mult,
  /** Célzott érték (csak "dart + target" bevitelnél). */
  aimValue: z.number().int().min(0).max(25).nullable().optional(),
  aimMult: mult.nullable().optional(),
  /** Board bevitel: a nyíl és a cél helye (tábla-sugár egység; a fal miatt kicsit a táblán túl is lehet). */
  x: z.number().min(-2).max(2).nullable().optional(),
  y: z.number().min(-2).max(2).nullable().optional(),
  aimX: z.number().min(-2).max(2).nullable().optional(),
  aimY: z.number().min(-2).max(2).nullable().optional(),
})

export const submitVisitSchema = z.object({
  matchId: id,
  /** A kliens által látott állapot sorszáma: ha a szerveren közben változott, a kör nem kerül be. */
  expectedVersion: z.number().int().min(0),
  score: z.number().int().min(0).max(180),
  darts: z.array(dart).min(1).max(3).optional(),
  dartsThrown: z.number().int().min(1).max(3).optional(),
  /** A kiszálló nyílra (duplára, master outnál triplára) dobott nyilak száma. */
  checkoutAttempts: z.number().int().min(0).max(3).optional(),
})

/**
 * SUBMIT VISIT: egy kör mentése. A szabályokat a motor (`ENGINES`) dönti el; szabálytalan körre `{ ok: false, problem }`
 * a válasz (várható eredmény, nem kivétel). A meccs sora zárolva van a kör idejére, így két egyszerre érkező kör nem keveredik,
 * a `expectedVersion` pedig kiszűri a már elavult állapotból beírt kört (OUT_OF_SYNC).
 *  - a kör és az állapota (`state_after`) ugyanabban a tranzakcióban mentődik, a meccs `state` / `version` mezője is
 *  - leg vége: a leg lezárul, az újnál a kezdő csapat forog; meccs vége: a meccs lezárul és az ELO is mentődik
 */
export const submitVisit = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(submitVisitSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireMatchAccess(data.matchId, me, 'score')

    // ACTION
    const out = await prisma.$transaction(async (tx) => {
      const m = await tx.match.findUnique({ where: { id: data.matchId }, select: { gameMode: true, settings: true, status: true, state: true, version: true, legs: { where: { endedAt: null }, select: { id: true, number: true } } } })
      if (!m) throw new MatchError('NOT_FOUND')
      if (m.status !== 'ONGOING') throw new MatchError('MATCH_LOCKED')
      if (!m.state) throw new MatchError('NO_STARTER')
      if (m.version !== data.expectedVersion)
        throw new MatchError('OUT_OF_SYNC')

      const settings = parseSettings(m.gameMode, m.settings)
      const result = ENGINES[settings.mode].applyVisit(
        m.state as unknown as X01State,
        settings.game,
        settings.structure,
        {
          score: data.score,
          darts: data.darts,
          dartsThrown: data.dartsThrown,
        },
      )
      if (!result.ok) return { ok: false as const, problem: result.problem }
      const { state: next, visit } = result

      // Az éppen futó leg (a meccs lekérdezésével együtt jött, nincs külön kör az adatbázisba)
      const leg = m.legs.find((l) => l.number === (m.state as unknown as X01State).legNumber)
      if (!leg) throw new MatchError('INVALID_MATCH')

      const turn = await tx.turn.create({
        data: {
          matchId: data.matchId,
          legId: leg.id,
          teamId: visit.teamId,
          playerId: visit.playerId,
          seq: next.version,
          score: visit.scored,
          dartsThrown: visit.dartsThrown,
          darts: data.darts
            ? (data.darts as unknown as Prisma.InputJsonArray)
            : undefined,
          checkoutAttempts: data.checkoutAttempts,
          stateAfter: next as unknown as Prisma.InputJsonObject,
        },
        select: turnSelect,
      })

      // A leg záró köre kiszálló kártyát ad (a nyilakkal együtt, ha megvannak); vendég és nem x01 mód nem kap
      const cards: CardAward[] = []
      if (visit.legWon) {
        await tx.leg.update({ where: { id: leg.id }, data: { endedAt: new Date(), winnerTeamId: visit.teamId } })
        const award = await awardCheckoutCard(tx, {
          gameMode: m.gameMode,
          legId: leg.id,
          playerId: visit.playerId,
          score: visit.scored,
          darts: data.darts?.map((d) => ({ value: d.value, mult: d.mult })),
          dartsThrown: visit.dartsThrown,
        })
        if (award) cards.push(award)
        if (!visit.matchWon) {
          await tx.leg.create({
            data: {
              matchId: data.matchId,
              number: next.legNumber,
              startingTeamId: next.legStarterId,
            },
          })
        }
      }

      // A `version` feltétel a zárolás helyett véd: ha közben más kör került be, a frissítés elbukik (P2025) és az egész tranzakció visszagördül
      const head = await tx.match.update({
        where: { id: data.matchId, version: data.expectedVersion },
        data: {
          state: next as unknown as Prisma.InputJsonObject,
          version: next.version,
          currentTeamId: next.currentTeamId,
          ...(visit.matchWon
            ? {
                status: 'ENDED',
                winnerTeamId: visit.teamId,
                endedAt: new Date(),
              }
            : {}),
        },
        select: headSelect,
      })

      // Meccs vége: az ELO ugyanebben a tranzakcióban íródik (egyszer: eloApplied)
      // és a Wolfram: helyezés szerinti jutalom + a fogadások elszámolása (végleges, ugyanebben a tranzakcióban)
      if (visit.matchWon) {
        await applyMatchElo(tx, data.matchId)
        await applyMatchRewards(tx, data.matchId)
        await awardMatchXp(tx, data.matchId)
        await settleMatchBets(tx, data.matchId)
      }

      return { ok: true as const, head: toHead(head), turn: toTurnRow(turn), ended: visit.matchWon, cards }
    }).catch((e: unknown) => {
      // Két egyszerre érkező kör: az egyik a (matchId, seq) egyediségen (P2002), vagy a version feltételen (P2025) bukik el
      const code = (e as { code?: string } | null)?.code
      if (code === 'P2002' || code === 'P2025') throw new MatchError('OUT_OF_SYNC')
      throw e
    })
    return out
})

