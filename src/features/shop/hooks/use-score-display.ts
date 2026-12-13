import { useCallback, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { shopKeys } from '../lib/query-keys'
import { loadCosmetics } from './use-cosmetics'

export interface ScoreDisplayShow {
  /** Új érték minden megjelenítéshez (a React így újraindítja az animációt). */
  id: number
  score: number
  /** A dobó felvett `scoreFx` tétele; null = az alapértelmezett kijelzés. */
  itemId: string | null
}

/** Legfeljebb ennyit várunk a dobó felvett tételére (ms), utána az alapértelmezett jelenik meg. */
const WAIT_MS = 800

/**
 * A nagy pontszám vezérlése: `run(userId, score)` lekéri a dobó felvett "Score display" tételét (gyorsítótárból, mindenkinél, aki a meccset nézi),
 * és megjeleníti. Vendégnél vagy ha nincs felvett tétel, az alapértelmezett kijelzés jön. Új dobás az előzőt felváltja.
 */
export function useScoreDisplay() {
  const qc = useQueryClient()
  const [show, setShow] = useState<ScoreDisplayShow | null>(null)
  const token = useRef(0)

  const run = useCallback(
    (userId: string | null | undefined, score: number) => {
      const id = ++token.current
      const equipped: Promise<string | null> = userId
        ? qc
            .ensureQueryData({ queryKey: shopKeys.cosmetics(userId), queryFn: () => loadCosmetics(userId) })
            .then((e) => e.scoreFx ?? null)
            .catch(() => null)
        : Promise.resolve(null)
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), WAIT_MS))
      void Promise.race([equipped, timeout]).then((itemId) => {
        if (token.current === id) setShow({ id, score, itemId })
      })
    },
    [qc],
  )

  const finish = useCallback(() => setShow(null), [])
  /** Visszavonásnál / meccs végén: a függőben lévő és a látható kijelzést is eldobja. */
  const cancel = useCallback(() => {
    token.current++
    setShow(null)
  }, [])

  return { show, run, finish, cancel }
}
