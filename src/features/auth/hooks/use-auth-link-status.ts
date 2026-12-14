import { useEffect, useState } from 'react'
import { useSession } from '#/hooks/use-session'
import { linkStatus, readAuthUrlError } from '../lib/auth-link'

const WAIT_MS = 8000

/** Az e-mailes linkek oldalaihoz: kész, hibás, vagy még várunk. A döntést a `linkStatus` hozza. */
export function useAuthLinkStatus() {
  const session = useSession()
  const [urlError] = useState(() => readAuthUrlError())
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), WAIT_MS)
    return () => clearTimeout(id)
  }, [])

  return linkStatus({ urlError, hasSession: session.status === 'signedIn', timedOut })
}