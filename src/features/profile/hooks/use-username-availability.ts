import { useApiQuery } from '#/lib/api'
import { useDebouncedValue } from '#/hooks/use-debounced-value'
import { ProfileError } from '../errors/profile-error'
import { profileKeys } from '../lib/profile'
import { USERNAME_REGEX } from '../lib/schemas'
import { usernameStatus, type UsernameStatus } from '../lib/username-status'
import { checkUsername } from '../profile.service'

/** Élő foglaltság-ellenőrzés (400 ms késleltetéssel) a saját `checkUsername` szerver-függvénnyel. A saját, jelenlegi neved mindig szabad. */
export function useUsernameAvailability(username: string, current?: string): UsernameStatus {
  const value = username.trim().toLowerCase()
  const debounced = useDebouncedValue(value, 400)
  const ready = USERNAME_REGEX.test(value) && value !== current && debounced === value

  const query = useApiQuery({
    key: profileKeys.of('username', debounced),
    fn: () => checkUsername({ data: { username: debounced } }),
    error: ProfileError,
    enabled: ready,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })

  return usernameStatus({ value, current, debounced, pending: ready && query.isPending, failed: query.isError, free: query.data })
}