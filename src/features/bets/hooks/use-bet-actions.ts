import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { walletKeys } from '#/features/wallet/lib/query-keys'
import { BetError } from '../errors/bet-error'
import { betKeys } from '../lib/query-keys'
import { joinBet } from '../services/join-bet.service'
import { openBet, type openBetSchema } from '../services/open-bet.service'
import type { z } from 'zod'

/** Mindkét művelet után az egyenleg és a fogadások frissülnek (hibánál is: pl. közben lezárult). */
function useRefresh() {
  const qc = useQueryClient()
  return () => {
    void qc.invalidateQueries({ queryKey: betKeys.all })
    void qc.invalidateQueries({ queryKey: walletKeys.all })
  }
}

/** Új állítás nyitása (vagy csatlakozás a már nyitotthoz): a nyitó a választott oldalra tesz. */
export function useOpenBet() {
  const refresh = useRefresh()
  return useMutation<{ betId: string; joined: boolean }, BetError, z.input<typeof openBetSchema>>({
    mutationFn: async (input) => {
      try {
        return await openBet({ data: input })
      } catch (e) {
        throw BetError.from(e)
      }
    },
    onSuccess: (r) => toast.success(r.joined ? 'You joined the bet!' : 'Bet placed!'),
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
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