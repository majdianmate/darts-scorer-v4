// features/auth/hooks/use-session.ts
import { useQuery } from '@tanstack/react-query'
import { sessionQueryOptions } from '../queries/auth.queries'

export const useSession = () => useQuery(sessionQueryOptions)