import { useCallback, useRef, useState } from 'react'
import { isVictoryFx, type VictoryFxId } from '../lib/victory-fx'
import { loadCosmetics } from './use-cosmetics'

export interface VictoryRun {
  /** A záró dobást dobó regisztrált játékos (az ő effektje megy); vendégnél nincs effekt. */
  userId: string | null
  title: string
  subtitle?: string
  color: string
}

export interface VictoryShow extends VictoryRun { fxId: VictoryFxId }

const WAIT_MS = 800

/**
 * A meccs végi victory effekt vezérlése. `run` lekéri a játékos felvett effektjét (legfeljebb 0,8 mp-ig vár rá), lejátssza,
 * és akkor tér vissza, amikor az effekt véget ért (vagy azonnal, ha nincs effekt). `stop` idő előtt lezárja (pl. visszavonásnál).
 */
export function useVictory() {
  const [show, setShow] = useState<VictoryShow | null>(null)
  const resolver = useRef<(() => void) | null>(null)

  const finish = useCallback(() => {
    setShow(null)
    resolver.current?.()
    resolver.current = null
  }, [])

  const run = useCallback(async (opts: VictoryRun): Promise<void> => {
    if (!opts.userId) return
    const equipped = await Promise.race([
      loadCosmetics(opts.userId).catch(() => null),
      new Promise<null>((r) => setTimeout(() => r(null), WAIT_MS)),
    ])
    const fxId = equipped?.victoryFx
    if (!isVictoryFx(fxId)) return
    await new Promise<void>((resolve) => {
      resolver.current = resolve
      setShow({ ...opts, fxId })
    })
  }, [])

  return { show, run, finish }
}
