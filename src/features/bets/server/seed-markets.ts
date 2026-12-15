import { prisma } from '#/db'
import { curateMarkets } from '../lib/pricing/curate'
import { isBettingOpen } from '../lib/window'
import { getBundle } from './book-store'
import { createBetRow } from './create-bet-row'
import { loadMatchContext } from './match-context'

/**
 * A meccs alap-fogadásainak felvétele: a Winner mindig nyitott, mellé a modell által kiválasztott, kínálható piacok.
 * Egyszer fut le meccsenként (ha már van Winner fogadás, nem csinál semmit); a szorzók ekkor rögzülnek.
 * A fogadás nyitva kell legyen; hiba esetén nem dob (a meccs fogadási ablaka enélkül is megnyílik).
 */
export async function ensureMarkets(matchId: string): Promise<void> {
  try {
    const ctx = await loadMatchContext(prisma, matchId)
    if (!ctx || ctx.support === 'none') return
    if (!isBettingOpen({ status: ctx.status, version: ctx.version, firstThrowAt: ctx.firstThrowAt })) return
    if ((await prisma.bet.count({ where: { matchId, metric: 'WINNER' } })) > 0) return

    const bundle = await getBundle(prisma, matchId)
    if (!bundle) return
    const markets = curateMarkets(bundle.book)
    if (markets.length === 0) return

    await prisma.$transaction(async (tx) => {
      // A meccs sorának zárolása: két egyidejű megnyitás ne vegye fel kétszer a piacokat
      await tx.$queryRaw`SELECT id FROM public.matches WHERE id = ${matchId}::uuid FOR UPDATE`
      if ((await tx.bet.count({ where: { matchId, metric: 'WINNER' } })) > 0) return
      for (const priced of markets) await createBetRow(tx, bundle.ctx, priced, bundle.ctx.createdById)
    })
  } catch (e) {
    console.error('[bets] ensureMarkets failed', e)
  }
}
