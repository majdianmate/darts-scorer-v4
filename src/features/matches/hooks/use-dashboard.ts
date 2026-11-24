import { useQuery } from '@tanstack/react-query'
import { getDashboard } from '../services/get-dashboard.service'

export const useDashboard = () =>
  useQuery({ queryKey: ['matches', 'dashboard'], queryFn: () => getDashboard(), staleTime: 30_000, refetchOnWindowFocus: true })