import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { shopKeys } from '#/features/shop/lib/query-keys'
import { walletKeys } from '#/features/wallet/lib/query-keys'
import { getItem } from '#/features/shop/lib/catalog'
import { PassError } from '../errors/pass-error'
import { passKeys } from '../lib/query-keys'
import { PASSES, type PassId } from '../lib/passes'
import type { Track } from '../lib/types'
import { XP_BOOST_PERCENT } from '../lib/boost'
import { activateBoostFn } from '../services/activate-boost.service'
import { buyPremiumFn } from '../services/buy-premium.service'
import { claimAll } from '../services/claim-all.service'
import { claimRewardFn } from '../services/claim-reward.service'
import type { RewardSummary } from '../server/grant-reward'

/** A szerver válaszából a felhasználónak szóló üzenet. */
function describe(s: RewardSummary): { title: string; description?: string } {
  if (s.kind === 'wolfram') return { title: `+${s.amount.toLocaleString('en-US')} Wolfram` }
  if (s.kind === 'duplicate') return { title: `+${s.wolfram} Wolfram`, description: `You already had ${getItem(s.itemId)?.name ?? s.itemId}, so you got Wolfram instead.` }
  return { title: `${getItem(s.itemId)?.name ?? s.itemId}${s.qty > 1 ? ` ×${s.qty}` : ''}`, description: 'Added to your inventory.' }
}

/** A pass műveletei után frissülő adatok: az állás, az egyenleg és a készlet. */
function useRefresh() {
  const qc = useQueryClient()
  return () => {
    void qc.invalidateQueries({ queryKey: passKeys.all })
    void qc.invalidateQueries({ queryKey: walletKeys.all })
    void qc.invalidateQueries({ queryKey: shopKeys.inventory })
  }
}

/** Egy jutalom átvétele. Nincs optimista frissítés: a szerver válaszára frissül. */
export function useClaimReward() {
  const refresh = useRefresh()
  return useMutation<{ title: string; description?: string; summary: RewardSummary }, PassError, { passId: PassId; level: number; track: Track; choice?: string }>({
    mutationFn: async (input) => {
      try {
        const { summary } = await claimRewardFn({ data: input })
        return { ...describe(summary), summary }
      } catch (e) {
        throw PassError.from(e)
      }
    },
    onSuccess: (m) => {
      toast.success(m.title, { description: m.description })
      refresh()
    },
    onError: (e) => toast.error(e.message),
  })
}

/** Minden átvehető jutalom egyszerre. */
export function useClaimAll() {
  const refresh = useRefresh()
  return useMutation<{ count: number; wolfram: number; items: number; needsChoice: number }, PassError, { passId: PassId }>({
    mutationFn: async (input) => {
      try {
        return await claimAll({ data: input })
      } catch (e) {
        throw PassError.from(e)
      }
    },
    onSuccess: (r) => {
      if (r.count === 0) toast(r.needsChoice > 0 ? 'Pick your Legendary reward first' : 'Nothing to claim yet')
      else {
        const parts = [r.wolfram > 0 ? `+${r.wolfram.toLocaleString('en-US')} Wolfram` : null, r.items > 0 ? `${r.items} item${r.items === 1 ? '' : 's'}` : null].filter(Boolean)
        toast.success(`Claimed ${r.count} reward${r.count === 1 ? '' : 's'}`, { description: parts.join(' · ') || undefined })
      }
      refresh()
    },
    onError: (e) => toast.error(e.message),
  })
}

/** A prémium megvásárlása. */
export function useBuyPremium() {
  const refresh = useRefresh()
  return useMutation<{ ok: true }, PassError, { passId: PassId }>({
    mutationFn: async (input) => {
      try {
        return await buyPremiumFn({ data: input })
      } catch (e) {
        throw PassError.from(e)
      }
    },
    onSuccess: (_r, v) => {
      toast.success(`${PASSES[v.passId].name} premium unlocked`, { description: 'Your premium rewards are ready to claim.' })
      refresh()
    },
    onError: (e) => toast.error(e.message),
  })
}

/** Egy XP Boost aktiválása: a szerver visszaigazolása után frissül a pass állása és a készlet. */
export function useActivateBoost() {
  const refresh = useRefresh()
  return useMutation<{ until: string }, PassError, void>({
    mutationFn: async () => {
      try {
        return await activateBoostFn()
      } catch (e) {
        throw PassError.from(e)
      }
    },
    onSuccess: (r) => {
      toast.success(`+${XP_BOOST_PERCENT}% XP boost active`, { description: `Until ${new Date(r.until).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}, on every pass.` })
      refresh()
    },
    onError: (e) => toast.error(e.message),
  })
}