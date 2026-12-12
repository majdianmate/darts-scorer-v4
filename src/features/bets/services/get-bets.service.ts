import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { BetError } from '../errors/bet-error'
import type { BetView } from '../lib/bet-view'
import { betRelation, myCircle } from '../server/bet-access'
import { betSelect, toBetView } from '../server/bet-select'

/** GET OPEN BETS: a nyitott fogadások, amikre csatlakozhatok (a klubjaim meccsei és a barátaim meccsei; a sajátomat nem). */
export const getOpenBets = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<BetView[]> => {
    const { clubIds, friendIds } = await myCircle(prisma, me)
    if (clubIds.length === 0 && friendIds.length === 0) return []

    const rows = await prisma.bet.findMany({
      where: {
        status: 'OPEN',
        match: {
          status: 'ONGOING',
          version: 0,
          createdById: { not: me },
          OR: [{ clubId: { in: clubIds } }, { clubId: null, createdById: { in: friendIds } }],
          // A meccs játékosa nem fogadhat a saját meccsére
          NOT: { players: { some: { OR: [{ userId: me }, { clubMember: { userId: me } }] } } },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: betSelect,
    })
    return rows.map((b) => toBetView(b, me, true))
  })

/** GET MY BETS: azok a fogadások, amikben részt veszek (aktív és korábbi), a legfrissebb elöl. */
export const getMyBets = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<BetView[]> => {
    const rows = await prisma.bet.findMany({
      where: { entries: { some: { userId: me } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
      select: betSelect,
    })
    return rows.map((b) => toBetView(b, me, false))
  })

/** GET MATCH BETS: egy meccs fogadásai (a meccs oldalához) + hogy nyithat-e újat. */
export const getMatchBets = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ matchId: z.string().uuid() }))
  .handler(async ({ data, context: { me } }): Promise<{ bets: BetView[]; canOpen: boolean; participant: boolean }> => {
    const rel = await betRelation(prisma, data.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')

    const [m, rows] = await Promise.all([
      prisma.match.findUnique({ where: { id: data.matchId }, select: { status: true, version: true } }),
      prisma.bet.findMany({ where: { matchId: data.matchId }, orderBy: { createdAt: 'asc' }, select: betSelect }),
    ])
    const open = m?.status === 'ONGOING' && m.version === 0
    return {
      bets: rows.map((b) => toBetView(b, me, rel.eligible && open)),
      canOpen: rel.eligible && open,
      participant: rel.participant,
    }
  })