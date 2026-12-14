import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { PassError } from '../errors/pass-error'
import { availability } from '../lib/availability'
import { levelFromXp, type LevelInfo } from '../lib/levels'
import { boostActive } from '../lib/boost'
import { hasPremium, PASSES, PASS_IDS, type PassId } from '../lib/passes'
import { TRACKS, type Track } from '../lib/types'

export interface PassState extends LevelInfo {
  passId: PassId
  name: string
  xp: number
  maxLevel: number
  /** Van-e a passnak prémium sávja egyáltalán (a regiszterből). */
  hasPremium: boolean
  premium: boolean
  premiumPrice: number | null
  /** Lejárt a pass (`endsAt`): nincs több XP és nem vehető prémium, az elért jutalmak átvehetők. */
  ended: boolean
  /** Az XP Boost lejárata (ISO), ha éppen él. */
  boostUntil: string | null
  /** Az átvett jutalmak: "FREE:3", "PREMIUM:5". */
  claimed: string[]
  balance: number
}

export const getPassSchema = z.object({ passId: z.enum(PASS_IDS) })

/** GET PASS: a saját állás egy passon: XP és szint, prémium, átvett jutalmak és az egyenleg (a prémium és az átvétel gombokhoz). */
export const getPass = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(getPassSchema)
  .handler(async ({ data, context: { me } }): Promise<PassState> => {
    const passId = data.passId
    const [progress, ent, claims, user] = await Promise.all([
      prisma.passProgress.findUnique({ where: { userId_passId: { userId: me, passId } }, select: { xp: true, boostUntil: true } }),
      prisma.passEntitlement.findUnique({ where: { userId_passId_tier: { userId: me, passId, tier: 'PREMIUM' } }, select: { passId: true } }),
      prisma.passClaim.findMany({ where: { userId: me, passId }, select: { level: true, track: true } }),
      prisma.user.findUnique({ where: { id: me }, select: { balance: true } }),
    ])
    if (!user) throw new PassError('USER_NOT_FOUND')
    const xp = progress?.xp ?? 0
    const def = PASSES[passId]
    return {
      passId,
      name: def.name,
      xp,
      maxLevel: def.maxLevel,
      ...levelFromXp(passId, xp),
      hasPremium: hasPremium(passId),
      premium: !!ent,
      premiumPrice: def.premiumPrice,
      ended: availability(def).kind === 'ended',
      boostUntil: progress && boostActive(progress.boostUntil) ? progress.boostUntil!.toISOString() : null,
      claimed: claims.filter((c: { track: string }) => (TRACKS as readonly string[]).includes(c.track)).map((c: { track: string; level: number }) => `${c.track as Track}:${c.level}`),
      balance: user.balance,
    }
  })