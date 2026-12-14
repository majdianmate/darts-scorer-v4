// features/auth/hooks/use-auth-listener.ts
import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '#/lib/supabase'
import { authKeys } from '../../../lib/auth-query-keys'

/** A root route-ban EGYSZER hívd meg. A Supabase minden változását a cache-be tükrözi. */
export function useAuthListener() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // Események: INITIAL_SESSION, SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, USER_UPDATED
      queryClient.setQueryData(authKeys.session, session)
      if (event === 'SIGNED_OUT') {
        queryClient.removeQueries({ queryKey: authKeys.profiles })
      }
    })
    return () => data.subscription.unsubscribe()
  }, [queryClient])
}