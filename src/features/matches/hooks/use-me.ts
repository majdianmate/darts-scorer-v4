import { useQuery } from '@tanstack/react-query'
import { getMe } from '../services/get-me.service'

export const meKey = ['matches', 'me'] as const

export function useMe() {
  return useQuery({ queryKey: meKey, queryFn: () => getMe(), staleTime: 5 * 60_000 })
}