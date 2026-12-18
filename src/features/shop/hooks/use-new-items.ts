import { useEffect, useRef, useState } from 'react'

const KEY = 'shop:seen-items'

const read = (): Set<string> | null => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw === null ? null : new Set(JSON.parse(raw) as string[])
  } catch {
    return null
  }
}
const write = (ids: Iterable<string>) => {
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids]))
  } catch {
    // privát mód: nem baj, a matrica csak újra megjelenik
  }
}

/**
 * Az inventoryban a még nem látott (új) tételek azonosítói. Az első látogatáskor mindent láttnak veszünk (különben a régi
 * tételek mind "NEW"-k lennének); az oldal elhagyásakor az éppen látott tételek láttnak számítanak.
 */
export function useNewItems(ids: readonly string[]): ReadonlySet<string> {
  const [fresh] = useState<ReadonlySet<string> | null>(() => (typeof window === 'undefined' ? new Set<string>() : read()))
  const latest = useRef(ids)
  latest.current = ids
  const first = useRef(fresh === null)
  useEffect(() => {
    if (first.current && ids.length > 0) {
      write(ids)
      first.current = false
    }
  }, [ids])
  useEffect(
    () => () => {
      write(new Set([...(read() ?? []), ...latest.current]))
    },
    [],
  )
  if (fresh === null) return new Set<string>()
  return new Set(ids.filter((id) => !fresh.has(id)))
}
