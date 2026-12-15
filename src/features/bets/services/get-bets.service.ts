import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { BetError } from '../errors/bet-error'
import type { BetView } from '../lib/bet-view'
import { BET_WINDOW_MS, isBettingOpen } from '../lib/window'
import { betRelation, myCircle } from '../server/bet-access'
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

/** GET MATCH BETS: egy meccs fogadásai (a meccs oldalához) + hogy nyithat-e újat, és mennyi ideig még. */
export const getMatchBets = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ matchId: z.string().uuid() }))
  .handler(async ({ data, context: { me } }): Promise<{ bets: BetView[]; canOpen: boolean; participant: boolean; closesInMs: number | null }> => {
    const rel = await betRelation(prisma, data.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')

    const [m, rows] = await Promise.all([
      prisma.match.findUnique({ where: { id: data.matchId }, select: { status: true, version: true, turns: { where: { seq: 1 }, take: 1, select: { createdAt: true } } } }),
      prisma.bet.findMany({ where: { matchId: data.matchId }, orderBy: { createdAt: 'asc' }, select: betSelect }),
    ])
    const firstThrowAt = m?.turns[0]?.createdAt ?? null
    const open = !!m && isBettingOpen({ status: m.status, version: m.version, firstThrowAt })
    // A számláló: csak az első dobás után fut (addig nincs határidő)
    const closesInMs = open && m.version > 0 && firstThrowAt ? Math.max(0, firstThrowAt.getTime() + BET_WINDOW_MS - Date.now()) : null
    return {
      bets: rows.map((b) => toBetView(b, me, rel.eligible && open)),
      canOpen: rel.eligible && open,
      participant: rel.participant,
      closesInMs,
    }
  })