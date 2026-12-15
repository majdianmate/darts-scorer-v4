import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { PredictionError } from '../errors/prediction-error'
import type { CheckoutRecords } from '../lib/checkout/types'
import type { PredictionUser, WinRecords } from '../lib/types'
import type { SimRecords } from '../lib/sim/types'
import { loadCheckoutRecords, loadPopulation } from '../server/load-checkouts'
import { loadSimulationPlayers, loadSimulationPopulation } from '../server/load-simulation'
import { loadPredictionUsers, loadWinRecords } from '../server/load-records'

/** Csak admin: a jogot a szerver az adatbázisból olvassa (a kliens `isAdmin` jelzése nem számít). */
async function assertAdmin(me: string) {
  const user = await prisma.user.findUnique({ where: { id: me }, select: { isAdmin: true } })
  if (!user?.isAdmin) throw new PredictionError('FORBIDDEN')
}

/** LIST PREDICTION USERS: az összes felhasználó a lezárt meccseik és győzelmeik számával. */
export const listPredictionUsers = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<PredictionUser[]> => {
    await assertAdmin(me)
    try {
      return await loadPredictionUsers(prisma)
    } catch (e) {
      throw PredictionError.from(e)
    }
  })

/** GET WIN RECORDS: a kijelölt játékosok mérlege (az utolsó `lastMatches` meccsből), ELO-ja és az egymás elleni meccseik. A görbéket a kliens számolja. */
export const getWinRecords = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ userIds: z.array(z.string().uuid()).min(1).max(6), lastMatches: z.number().int().min(5).max(5000), startingScore: z.number().int().min(101).max(1001).nullable() }))
  .handler(async ({ data, context: { me } }): Promise<WinRecords> => {
    await assertAdmin(me)
    try {
      return await loadWinRecords(prisma, data.userIds, data.lastMatches, data.startingScore)
    } catch (e) {
      throw PredictionError.from(e)
    }
  })

/** GET CHECKOUT RECORDS: a kijelölt játékosok minden kiszállható maradékról indult köre (a görbéket a kliens számolja). */
export const getCheckoutRecords = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(
    z.object({
      userIds: z.array(z.string().uuid()).min(1).max(6),
      lastMatches: z.number().int().min(5).max(5000),
      startingScore: z.number().int().min(101).max(1001).nullable(),
      outMode: z.enum(['DOUBLE', 'STRAIGHT', 'MASTER']),
    }),
  )
  .handler(async ({ data, context: { me } }): Promise<CheckoutRecords> => {
    await assertAdmin(me)
    try {
      const [players, population] = await Promise.all([
        loadCheckoutRecords(prisma, data.userIds, data.lastMatches, data.startingScore, data.outMode),
        loadPopulation(prisma, data.startingScore, data.outMode),
      ])
      return { players, population }
    } catch (e) {
      throw PredictionError.from(e)
    }
  })

/** GET SIMULATION RECORDS: a kijelölt játékosok kör szintű története (pontszám-eloszlás, kiszállók) és mindenkié a meccs-szimulációhoz. */
export const getSimulationRecords = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ userIds: z.array(z.string().uuid()).min(1).max(6), lastMatches: z.number().int().min(5).max(5000), startingScore: z.number().int().min(101).max(1001).nullable() }))
  .handler(async ({ data, context: { me } }): Promise<SimRecords> => {
    await assertAdmin(me)
    try {
      const [players, population] = await Promise.all([loadSimulationPlayers(prisma, data.userIds, data.lastMatches, data.startingScore), loadSimulationPopulation(prisma, data.startingScore)])
      return { players, population }
    } catch (e) {
      throw PredictionError.from(e)
    }
  })
