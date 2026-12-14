import { useEffect, useRef } from 'react'
import { subscribe, type Listener } from './realtime-hub'

/**
 * Feliratkozik a megadott csatornákra, amíg a komponens él. A lista változhat (pl. új klub): a kulcs változásakor
 * épül újra. A `listener` frissítése nem indít újra feliratkozást.
 */
export function useTopics(topics: readonly string[], listener: Listener) {
  const latest = useRef(listener)
  useEffect(() => {
    latest.current = listener
  })

  const key = [...new Set(topics)].sort().join('|')
  useEffect(() => {
    if (!key) return
    const offs = key.split('|').map((t) =>
      subscribe(t, {
        onMessage: (m) => latest.current.onMessage(m),
        onResync: () => latest.current.onResync?.(),
      }),
    )
    return () => {
      for (const off of offs) off()
    }
  }, [key])
}