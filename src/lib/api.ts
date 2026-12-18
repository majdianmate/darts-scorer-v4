import {
    useMutation,
    useQuery,
    useQueryClient,
    type QueryClient,
    type QueryKey,
    type UseMutationOptions,
  } from '@tanstack/react-query'
  import { notify } from '#/lib/notify'
  
  /** Bármi, aminek van `from(error)` függvénye: a `defineErrors` által adott hibatípusok. */
  export interface ErrorClass<E extends Error> {
    from(error: unknown): E
  }
  
  /** Meghív egy szerver-függvényt, és minden hibát a megadott hibatípusra fordít. */
  export async function callApi<T, E extends Error>(fn: () => Promise<T>, error: ErrorClass<E>): Promise<T> {
    try {
      return await fn()
    } catch (e) {
      throw error.from(e)
    }
  }
  
  interface ApiQuery<T, E extends Error> {
    key: QueryKey
    fn: () => Promise<T>
    error: ErrorClass<E>
    enabled?: boolean
    staleTime?: number
    refetchOnWindowFocus?: boolean
  }
  
  /** Adat lekérdezése: a hiba mindig a megadott hibatípus (olvasható üzenettel). */
  export function useApiQuery<T, E extends Error>(o: ApiQuery<T, E>) {
    return useQuery<T, E>({
      queryKey: o.key,
      queryFn: () => callApi(o.fn, o.error),
      enabled: o.enabled,
      staleTime: o.staleTime,
      refetchOnWindowFocus: o.refetchOnWindowFocus,
    })
  }
  
  interface ApiMutation<V, T, E extends Error> {
    fn: (vars: V) => Promise<T>
    error: ErrorClass<E>
    /** Siker esetén ez a szöveg jelenik meg (toast). */
    success?: string | ((data: T, vars: V) => string)
    /** Ezeket a lekérdezéseket frissíti a művelet UTÁN, sikernél és hibánál is. */
    invalidate?: readonly QueryKey[]
    /** Hibánál alapból toast jelenik meg; `false`-szal kikapcsolható (pl. ha az űrlap maga mutatja a hibát). */
    toastError?: boolean
    onSuccess?: (data: T, vars: V) => void
    onError?: (error: E, vars: V) => void
  }
  
  /** A mutáció beállításai (külön függvény, hogy React nélkül is tesztelhető legyen). */
  export function apiMutationOptions<V, T, E extends Error>(
    qc: QueryClient,
    o: ApiMutation<V, T, E>,
  ): UseMutationOptions<T, E, V> {
    return {
      mutationFn: (vars) => callApi(() => o.fn(vars), o.error),
      onSuccess: (data, vars) => {
        if (o.success) notify.success(typeof o.success === 'function' ? o.success(data, vars) : o.success)
        o.onSuccess?.(data, vars)
      },
      onError: (e, vars) => {
        if (o.toastError !== false) notify.error(e.message)
        o.onError?.(e, vars)
      },
      onSettled: () => {
        for (const queryKey of o.invalidate ?? []) void qc.invalidateQueries({ queryKey })
      },
    }
  }
  
  /** Művelet (írás): hibakezelés, toast és frissítés egy helyen. */
  export function useApiMutation<V = void, T = unknown, E extends Error = Error>(o: ApiMutation<V, T, E>) {
    const qc = useQueryClient()
    return useMutation<T, E, V>(apiMutationOptions(qc, o))
  }