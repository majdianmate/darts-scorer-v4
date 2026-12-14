/** Mit mutassunk egy lekérdezés állapota alapján. */
export type QueryView = 'loading' | 'error' | 'empty' | 'ready'

interface QueryLike<T> {
  isPending: boolean
  error: Error | null
  data: T | undefined
}

/** Alapból üres, ha tömb és nincs eleme. */
export const defaultIsEmpty = (data: unknown): boolean => Array.isArray(data) && data.length === 0

/** Betöltés → hiba → üres → kész: ebben a sorrendben dől el, mit mutatunk. */
export function queryView<T>(query: QueryLike<T>, isEmpty: (data: T) => boolean = defaultIsEmpty): QueryView {
  if (query.isPending) return 'loading'
  if (query.error || query.data === undefined) return 'error'
  return isEmpty(query.data) ? 'empty' : 'ready'
}