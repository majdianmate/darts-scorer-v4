// features/auth/hooks/use-profile.ts
import { useQuery } from '@tanstack/react-query'
import { profileQueryOptions } from '../lib/auth.queries'

export function useProfile(userId: string | undefined) {
  return useQuery({ ...profileQueryOptions(userId ?? ''), enabled: !!userId })
}