import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { walletKeys } from '#/features/wallet/lib/query-keys'
import { BetError } from '../errors/bet-error'
import { betKeys } from '../lib/query-keys'
import { joinBet } from '../services/join-bet.service'
import { createBet, previewBet } from '../services/match-bets.service'
import type { BetPreview, claimSchema } from '../services/match-bets.service'
import type { z } from 'zod'

/** Mindkét művelet után az egyenleg és a fogadások frissülnek (hibánál is: pl. közben lezárult). */
function useRefresh() {
  const qc = useQueryClient()
  return () => {
    void qc.invalidateQueries({ queryKey: betKeys.all })
    void qc.invalidateQueries({ queryKey: walletKeys.all })
  }
}

/** Új fogadás felvétele (tét nélkül); a tétet a csatlakozás adja. */
export function useCreateBet() {
  const refresh = useRefresh()
  return useMutation<{ betId: string; existed: boolean }, BetError, z.input<typeof claimSchema>>({
    mutationFn: async (input) => {
      try {
        return await createBet({ data: input })
      } catch (e) {
        throw BetError.from(e)
      }
    },
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
  })
}

/** Egy állítás előnézete (esély, szorzók, görbe); nem ír semmit. */
export function usePreviewBet() {
  return useMutation<BetPreview, BetError, z.input<typeof claimSchema>>({
    mutationFn: async (input) => {
      try {
        return await previewBet({ data: input })
      } catch (e) {
        throw BetError.from(e)
      }
    },
  })
}

/** Csatlakozás egy fogadáshoz: AGREE vagy AGAINST. */
export function useJoinBet() {
  const refresh = useRefresh()
  return useMutation<{ ok: true }, BetError, { betId: string; side: 'AGREE' | 'AGAINST'; stake: number }>({
    mutationFn: async (input) => {
      try {
        return await joinBet({ data: input })
      } catch (e) {
        throw BetError.from(e)
      }
    },
    onSuccess: () => toast.success('You’re in!'),
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
  })
}