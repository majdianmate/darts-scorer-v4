import { useEffect, useState } from 'react'
import { USERNAME_REGEX } from '../../../lib/auth.schemas'
import { isUsernameAvailable } from '../services/username.service'

export type UsernameStatus = 'idle' | 'invalid' | 'checking' | 'available' | 'taken' | 'error'

/** Élő foglaltság-ellenőrzés (400 ms késleltetéssel). A saját, jelenlegi neved mindig szabad. */
export function useUsernameAvailability(username: string, current?: string): UsernameStatus {
  const [status, setStatus] = useState<UsernameStatus>('idle')

  useEffect(() => {
    const u = username.trim().toLowerCase()
    if (!u) return setStatus('idle')
    if (!USERNAME_REGEX.test(u)) return setStatus('invalid')
    if (u === current) return setStatus('available')

    setStatus('checking')
    let stale = false
    const id = setTimeout(async () => {
      try {
        const free = await isUsernameAvailable(u)
        if (!stale) setStatus(free ? 'available' : 'taken')
      } catch {
        if (!stale) setStatus('error') // a végső ellenőrzést a mentés úgyis elvégzi
      }
    }, 400)
    return () => { stale = true; clearTimeout(id) }
  }, [username, current])

  return status
}
