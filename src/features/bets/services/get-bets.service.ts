import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import type { BetView } from '../lib/bet-view'
import { BET_WINDOW_MS } from '../lib/window'
import { myCircle } from '../server/bet-access'
import { betSelect, toBetView } from '../server/bet-select'

/**
 * GET OPEN BETS: a nyitott fogadások a klubjaim és a barátaim meccsein, valamint a saját meccseimen.
 * A saját meccsemen (létrehozó / játékos) látom őket, de nem csatlakozhatok (canJoin = false).
 */
export const getOpenBets = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<BetView[]> => {
    const { clubIds, friendIds } = await myCircle(prisma, me)
    const mine = { OR: [{ createdById: me }, { players: { some: { OR: [{ userId: me }, { clubMember: { userId: me } }] } } }] }

    const cutoff = new Date(Date.now() - BET_WINDOW_MS)
    const rows = await prisma.bet.findMany({
      where: {
        status: 'OPEN',
        match: {
          status: 'ONGOING',
          // Még nem dobtak, vagy az első dobás óta nincs 3 perc
          OR: [{ version: 0 }, { turns: { some: { seq: 1, createdAt: { gt: cutoff } } } }],
          AND: [{ OR: [{ clubId: { in: clubIds } }, { clubId: null, createdById: { in: friendIds } }, mine] }],
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: betSelect,
    })

    // Mely meccsek a sajátjaim (ott csak nézhetem a fogadásokat)
    const matchIds = [...new Set(rows.map((b) => b.matchId).filter((id): id is string => !!id))]
    const own = matchIds.length ? await prisma.match.findMany({ where: { id: { in: matchIds }, ...mine }, select: { id: true } }) : []
    const ownIds = new Set(own.map((m) => m.id))
    return rows.map((b) => toBetView(b, me, !(b.matchId && ownIds.has(b.matchId))))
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
