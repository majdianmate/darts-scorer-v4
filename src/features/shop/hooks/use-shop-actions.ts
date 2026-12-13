import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { walletKeys } from '#/features/wallet/lib/query-keys'
import { ShopError } from '../errors/shop-error'
import { shopKeys } from '../lib/query-keys'
import { buyBundle } from '../services/buy-bundle.service'
import { buyItem } from '../services/buy-item.service'
import { equipItem } from '../services/equip-item.service'
import type { Slot } from '../lib/types'

/** Vásárlás / felvétel után a készlet, az egyenleg és (a más felhasználóknál látszó) profil-adatok frissülnek. */
function useRefresh() {
  const qc = useQueryClient()
  return () => {
    void qc.invalidateQueries({ queryKey: shopKeys.all })
    void qc.invalidateQueries({ queryKey: walletKeys.all })
  }
}

const run = async <T,>(fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn()
  } catch (e) {
    throw ShopError.from(e)
  }
}

export function useBuyItem() {
  const refresh = useRefresh()
  return useMutation<{ balance: number }, ShopError, string>({
    mutationFn: (itemId) => run(() => buyItem({ data: { itemId } })),
    onSuccess: () => toast.success('Purchase complete!'),
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
  })
}

export function useBuyBundle() {
  const refresh = useRefresh()
  return useMutation<{ balance: number }, ShopError, string>({
    mutationFn: (bundleId) => run(() => buyBundle({ data: { bundleId } })),
    onSuccess: () => toast.success('Bundle unlocked!'),
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
  })
}

export function useEquip() {
  const refresh = useRefresh()
  return useMutation<unknown, ShopError, { slot: Slot; itemId: string | null }>({
    mutationFn: (input) => run(() => equipItem({ data: input })),
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
  })
}
