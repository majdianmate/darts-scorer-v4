import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from '#/lib/supabase'

export type SessionState =
  | { status: 'loading'; session: null }
  | { status: 'signedIn'; session: Session }
  | { status: 'signedOut'; session: null }

/**
 * KI VAN BELÉPVE? Élő állapot: belépéskor, kilépéskor és a token megújulásakor magától frissül.
 * A szerveren és az első renderkor 'loading' (a böngésző tárolójából csak utána olvasunk), ezért nincs hidratálási eltérés.
 */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ status: 'loading', session: null })

  useEffect(() => {
    const apply = (session: Session | null) =>
      setState(session ? { status: 'signedIn', session } : { status: 'signedOut', session: null })

    void supabase.auth.getSession().then(({ data }) => apply(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => apply(session))
    return () => data.subscription.unsubscribe()
  }, [])

  return state
}