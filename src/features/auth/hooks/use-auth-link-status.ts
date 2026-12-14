// features/auth/hooks/use-auth-link-status.ts
import { useEffect, useState } from 'react'
import { readAuthUrlError } from '../utils/read-auth-url-error'
import { useSession } from '../../../hooks/use-session'

export type AuthLinkStatus = 'checking' | 'ready' | 'error'

/**
 * Az e-mailes linkek (megerősítés, jelszó-visszaállítás) oldalaihoz:
 *  - 'ready'    -> a link érvényes, a user session-t kapott
 *  - 'error'    -> hiba az URL-ben, vagy 8 mp alatt nem jött session
 *  - 'checking' -> még várunk
 */
export function useAuthLinkStatus(): { status: AuthLinkStatus; errorCode?: string } {
  const { data: session } = useSession()
  const [urlError] = useState(readAuthUrlError)
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), 8000)
    return () => clearTimeout(id)
  }, [])

  if (urlError) return { status: 'error', errorCode: urlError.code }
  if (session) return { status: 'ready' }
  if (timedOut) return { status: 'error', errorCode: 'timeout' }
  return { status: 'checking' }
}