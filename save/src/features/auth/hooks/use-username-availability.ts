import { useQuery } from '@tanstack/react-query'
import { USERNAME_REGEX } from '../schemas/auth.schemas'
import { checkUsernameAvailable } from '../services/username.service'
import { useDebouncedValue } from './use-debounced-value'

export type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken'

/**
 * Gépelés közben ellenőrzi, hogy szabad-e a username (debounce-olva).
 * `ignore`: a user jelenlegi username-je (onboardingnál), azt nem kell ellenőrizni.
 */
export function useUsernameAvailability(raw: string, ignore?: string): UsernameStatus {
  const username = raw.trim().toLowerCase()
  const debounced = useDebouncedValue(username, 450)

  const valid = USERNAME_REGEX.test(username)
  const skip = !valid || username === ignore
  const settled = debounced === username // a debounce már utolérte a beírt értéket

  const { data, isFetching } = useQuery({
    queryKey: ['auth', 'username-available', debounced],
    queryFn: () => checkUsernameAvailable(debounced),
    enabled: valid && username !== ignore && settled,
    staleTime: 30_000,
    retry: false,
  })

  if (skip) return 'idle'
  if (!settled || isFetching || data === undefined) return 'checking'
  return data ? 'available' : 'taken'
}
