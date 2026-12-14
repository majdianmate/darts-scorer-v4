import type { Prisma } from '#/generated/prisma/client'
import { PassError } from '../errors/pass-error'
import { levelFromXp } from '../lib/levels'
import { passDef, type PassId } from '../lib/passes'
import type { Track } from '../lib/types'
import { viewReward } from '../lib/reward-view'
import { grantReward, rewardLabel, type RewardSummary } from './grant-reward'

type Tx = Prisma.TransactionClient

export interface ClaimResult {
  passId: PassId
  level: number
  track: Track
  summary: RewardSummary
}

/** A játékos szintje és prémiuma egy passon (egy helyen olvasva). */
export async function readStanding(tx: Tx, userId: string, passId: PassId): Promise<{ level: number; premium: boolean }> {
  const [progress, ent] = await Promise.all([
    tx.passProgress.findUnique({ where: { userId_passId: { userId, passId } }, select: { xp: true } }),
    tx.passEntitlement.findUnique({ where: { userId_passId_tier: { userId, passId, tier: 'PREMIUM' } }, select: { passId: true } }),
  ])
  return { level: levelFromXp(passId, progress?.xp ?? 0).level, premium: !!ent }
}

/**
 * Egy jutalom átvétele (a hívó tranzakciójában). Szabályok: létezik a jutalom, elérted a szintet (a 0. szint, a kezdő ajándék, mindig megvan),
 * a premium sávhoz kell a prémium, a "soon" jutalom még nem vehető át, a választós jutalomhoz meg kell adni a választást. Az átvétel (`pass_claims`) egyedi kulcsa
 * védi a dupla átvételtől, ezért két egyszerre érkező kattintás közül csak az egyik fizet.
 */
export async function claimReward(
  tx: Tx,
  a: { userId: string; passId: PassId; level: number; track: Track; choice?: string; standing?: { level: number; premium: boolean } },
): Promise<ClaimResult> {
  const reward = passDef(a.passId).rewards[a.track][a.level]
  if (!reward) throw new PassError('NO_REWARD')
  const { level, premium } = a.standing ?? (await readStanding(tx, a.userId, a.passId))
  if (a.level > level) throw new PassError('LEVEL_NOT_REACHED')
  if (a.track === 'PREMIUM' && !premium) throw new PassError('PREMIUM_REQUIRED')
  if (reward.kind === 'soon') throw new PassError('NOT_AVAILABLE_YET')
  if (reward.kind === 'choice' && (!a.choice || !reward.options.includes(a.choice))) throw new PassError('CHOICE_REQUIRED')

  const created = await tx.passClaim.createMany({
    data: [{ userId: a.userId, passId: a.passId, level: a.level, track: a.track, reward: rewardLabel(reward, a.choice) }],
    skipDuplicates: true,
  })
  if (created.count === 0) throw new PassError('ALREADY_CLAIMED')

  const summary = await grantReward(tx, {
    userId: a.userId,
    reward,
    choice: a.choice,
    ref: `pass:${a.passId}:${a.track}:${a.level}`,
    label: viewReward(reward).title,
  })
  return { passId: a.passId, level: a.level, track: a.track, summary }
}

export interface ClaimAllResult {
  count: number
  wolfram: number
  items: number
  /** Átvétel nélkül maradt, mert választás kell hozzá (a játékosnak kell eldöntenie). */
  needsChoice: number
}

/**
 * Minden átvehető jutalom egyszerre (a hívó tranzakciójában): a kezdő ajándéktól (0. szint) az elért szintekig, a FREE és (ha megvan a prémium) a PREMIUM sávon.
 * A választós és a még nem elérhető ("soon") jutalmat kihagyja.
 */
export async function claimAllRewards(tx: Tx, userId: string, passId: PassId): Promise<ClaimAllResult> {
  const standing = await readStanding(tx, userId, passId)
  const tracks: Track[] = standing.premium ? ['FREE', 'PREMIUM'] : ['FREE']
  const done = await tx.passClaim.findMany({ where: { userId, passId }, select: { level: true, track: true } })
  const claimed = new Set(done.map((c: { level: number; track: string }) => `${c.track}:${c.level}`))

  const out: ClaimAllResult = { count: 0, wolfram: 0, items: 0, needsChoice: 0 }
  for (const track of tracks) {
    for (let level = 0; level <= standing.level; level++) {
      const reward = passDef(passId).rewards[track][level]
      if (!reward || claimed.has(`${track}:${level}`) || reward.kind === 'soon') continue
      if (reward.kind === 'choice') {
        out.needsChoice += 1
        continue
      }
      const r = await claimReward(tx, { userId, passId, level, track, standing })
      out.count += 1
      if (r.summary.kind === 'wolfram') out.wolfram += r.summary.amount
      else if (r.summary.kind === 'duplicate') out.wolfram += r.summary.wolfram
      else out.items += r.summary.qty
    }
  }
  return out
}