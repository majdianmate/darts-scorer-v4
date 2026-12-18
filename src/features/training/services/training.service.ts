import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { TrainingError } from '../errors/training-error'
import type { TrainingSession } from '../lib/training'
import {
  deleteSession,
  finishSession,
  getActiveSession,
  getHome,
  getSession,
  saveRound,
  undoRound,
} from '../server/training-db'
import type { TrainingHome } from '../server/training-db'

const aimRing = z.enum(['S', 'D', 'T', 'SB', 'DB'])
const hitRing = z.enum(['S', 'D', 'T', 'SB', 'DB', 'MISS'])
const mode = z.enum(['FREE', 'TARGET'])
/** Pozíció tábla-sugárban; a fal miatt a táblán kívül is lehet (legfeljebb 1,45). */
const pos = z.number().min(-1.5).max(1.5)
const seg = z.number().int().min(1).max(20).nullable()

const dart = z.object({
  dartIndex: z.number().int().min(0).max(2),
  target: z.object({ ring: aimRing, number: seg }).optional(),
  aim: z.object({ x: pos, y: pos, ring: aimRing, number: seg }),
  landing: z.object({
    x: pos,
    y: pos,
    ring: hitRing,
    number: seg,
    value: z.number().int().min(0).max(60),
  }),
  createdAt: z.number().int(),
})

/** GET TRAINING HOME: a modell számai és a korábbi edzések. */
export const getTrainingHome = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<TrainingHome> => {
    try {
      return await getHome(prisma, me)
    } catch (e) {
      throw TrainingError.from(e)
    }
  })

/** GET TRAINING SESSION: egy edzés az összes nyilával (a kiértékelést a kliens számolja). */
export const getTrainingSession = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ sessionId: z.string().uuid() }))
  .handler(async ({ data, context: { me } }): Promise<TrainingSession> => {
    try {
      return await getSession(prisma, me, data.sessionId)
    } catch (e) {
      throw TrainingError.from(e)
    }
  })

/** GET ACTIVE TRAINING SESSION: a félbehagyott edzés az adott módban (vagy null). */
export const getActiveTrainingSession = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ mode }))
  .handler(
    async ({ data, context: { me } }): Promise<TrainingSession | null> => {
      try {
        return await getActiveSession(prisma, me, data.mode)
      } catch (e) {
        throw TrainingError.from(e)
      }
    },
  )

/** SAVE TRAINING ROUND: egy kör (1–3 nyíl) mentése; az első körnél létrehozza az edzést. Az újraküldés nem duplikál. */
export const saveTrainingRound = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(
    z.object({
      sessionId: z.string().uuid(),
      mode,
      startedAt: z.number().int(),
      round: z.number().int().min(1).max(5000),
      darts: z.array(dart).min(1).max(3),
    }),
  )
  .handler(async ({ data, context: { me } }) => {
    try {
      return await saveRound(prisma, me, data)
    } catch (e) {
      throw TrainingError.from(e)
    }
  })

/** UNDO TRAINING ROUND: egy kör törlése. */
export const undoTrainingRound = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(
    z.object({ sessionId: z.string().uuid(), round: z.number().int().min(1) }),
  )
  .handler(async ({ data, context: { me } }): Promise<{ ok: true }> => {
    try {
      await undoRound(prisma, me, data.sessionId, data.round)
      return { ok: true }
    } catch (e) {
      throw TrainingError.from(e)
    }
  })

/** FINISH TRAINING SESSION: az edzés lezárása (üres edzés törlődik). */
export const finishTrainingSession = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ sessionId: z.string().uuid() }))
  .handler(async ({ data, context: { me } }) => {
    try {
      return await finishSession(prisma, me, data.sessionId)
    } catch (e) {
      throw TrainingError.from(e)
    }
  })

/** DELETE TRAINING SESSION: egy edzés törlése. */
export const deleteTrainingSession = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ sessionId: z.string().uuid() }))
  .handler(async ({ data, context: { me } }): Promise<{ ok: true }> => {
    try {
      await deleteSession(prisma, me, data.sessionId)
      return { ok: true }
    } catch (e) {
      throw TrainingError.from(e)
    }
  })
