// src/features/shop/hooks/use-throw-sound.ts
import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getItem } from '../lib/catalog'
import { shopKeys } from '../lib/query-keys'
import { isMuted, playSound } from '../lib/sound'
import { loadCosmetics } from './use-cosmetics'

/**
 * A sima dobás hangja: a dobó játékos felvett "Throw sound" tétele szól (mindenkinél, aki a meccset nézi, és nem némította
 * a hangot). Vendégnél, vagy ha nincs felvett hang, nem szól semmi. A felvett kozmetikumok gyorsítótárból jönnek
 * (30 mp-nél régebbi adat újra lekérődik), így csak az első dobásnál van kis késés.
 */
export function useThrowSound() {
  const qc = useQueryClient()
  return useCallback(
    (userId: string | null | undefined) => {
      if (!userId || isMuted()) return
      qc.fetchQuery({ queryKey: shopKeys.cosmetics(userId), queryFn: () => loadCosmetics(userId), staleTime: 30_000 })
        .then((equipped) => {
          const item = equipped.throwSound ? getItem(equipped.throwSound) : undefined
          if (item?.art.audio) playSound(item.art.audio)
        })
        .catch(() => undefined)
    },
    [qc],
  )
}