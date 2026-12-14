import type { ReactNode } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { defaultIsEmpty, queryView } from '#/lib/query-view'
import { PageSpinner } from '#/components/spinner'

interface QueryStateProps<T> {
  query: Pick<UseQueryResult<T, Error>, 'isPending' | 'error' | 'data' | 'refetch'>
  /** Ezt írja ki, ha nincs mit mutatni (pl. "No bets yet."). Ha nincs megadva, az üres lista is "kész" állapotnak számít. */
  empty?: ReactNode
  /** Mikor számít üresnek az adat? Alapból: üres tömb. */
  isEmpty?: (data: T) => boolean
  /** Az elem, amit betöltés közben mutat (alapból forgó jelző). */
  loading?: ReactNode
  /** Ez rajzolja ki az adatot, ha minden rendben. */
  children: (data: T) => ReactNode
}

/**
 * BETÖLTÉS / HIBA / ÜRES / KÉSZ egy helyen. Nem kell többé minden oldalon `if (isPending) … if (error) …`.
 *
 *   <QueryState query={bets} empty="No bets yet.">
 *     {(list) => list.map(…)}
 *   </QueryState>
 */
export function QueryState<T>({ query, empty, isEmpty = defaultIsEmpty, loading, children }: QueryStateProps<T>) {
  const view = queryView(query, empty === undefined ? () => false : isEmpty)

  if (view === 'loading') return <>{loading ?? <PageSpinner />}</>

  if (view === 'error') {
    return (
      <div role="alert" className="box-sm flex flex-wrap items-center justify-between gap-3 bg-card p-4">
        <p className="font-bold text-destructive">{query.error?.message ?? 'Could not load this.'}</p>
        <button type="button" onClick={() => void query.refetch()} className="box-sm press bg-warning px-4 py-2 text-sm font-black uppercase text-primary-foreground">
          Retry
        </button>
      </div>
    )
  }

  if (view === 'empty') return <p className="font-bold text-muted-foreground">{empty}</p>

  return <>{children(query.data as T)}</>
}