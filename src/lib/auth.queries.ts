// features/auth/queries/auth.queries.ts
import { queryOptions } from '@tanstack/react-query'
import { authKeys } from './auth-query-keys'
import { getProfile } from '../server/profile.service'
import { getSession } from '../server/session.service'

export const sessionQueryOptions = queryOptions({
  queryKey: authKeys.session,
  queryFn: getSession,
  staleTime: Infinity, // a useAuthListener tartja frissen
})

export const profileQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: authKeys.profile(userId),
    queryFn: () => getProfile(userId),
    staleTime: 5 * 60 * 1000,
  })