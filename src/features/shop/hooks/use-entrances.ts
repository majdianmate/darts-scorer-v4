import { useCallback, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ENTRANCE_MAX, isEntrance, type EntranceId } from '../lib/entrance'
import { shopKeys } from '../lib/query-keys'
import { loadCosmetics } from './use-cosmetics'

export interface EntranceRun {
  /** A belépő regisztrált játékos (vendégnek nincs belépője). */
  userId: string | null
  title: string
  subtitle?: string
  color: string
}

export interface EntranceShow extends EntranceRun { fxId: EntranceId }

/** Legfeljebb ennyit várunk egy játékos felvett tételére (ms), utána kimarad a belépője. */
const WAIT_MS = 800

/**
 * A meccs eleji belépők vezérlése. `run` lekéri a játékosok felvett belépőit (gyorsítótárból, legfeljebb 0,8 mp-ig vár), és a meglévőket egymás után
 * lejátssza (legfeljebb `ENTRANCE_MAX` darabot); akkor tér vissza, amikor mind lement. `finish` a jelenlegit zárja (kattintás / lejárat), `cancel` mindet.
 */
export function useEntrances() {
  const qc = useQueryClient()
  const [show, setShow] = useState<EntranceShow | null>(null)
  const resolver = useRef<(() => void) | null>(null)
  const token = useRef(0)

  const finish = useCallback(() => {
    setShow(null)
    resolver.current?.()
    resolver.current = null
  }, [])

  const cancel = useCallback(() => {
    token.current++
    finish()
  }, [finish])

  const run = useCallback(
    async (players: EntranceRun[]): Promise<void> => {
      const t = ++token.current
      const loaded = await Promise.all(
        players.map(async (p): Promise<EntranceShow | null> => {
          const userId = p.userId
          if (!userId) return null
          const equipped = await Promise.race([
            qc.ensureQueryData({ queryKey: shopKeys.cosmetics(userId), queryFn: () => loadCosmetics(userId) }).catch(() => null),
            new Promise<null>((r) => setTimeout(() => r(null), WAIT_MS)),
          ])
          const fxId = equipped?.entrance
          return isEntrance(fxId) ? { ...p, fxId } : null
        }),
      )
      const list = loaded.filter((s): s is EntranceShow => s !== null).slice(0, ENTRANCE_MAX)
      for (const s of list) {
        if (token.current !== t) return
        await new Promise<void>((resolve) => {
          resolver.current = resolve
          setShow(s)
        })
      }
    },
    [qc],
  )

  return { show, run, finish, cancel }
}