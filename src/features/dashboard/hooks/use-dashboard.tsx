import { useQuery } from '@tanstack/react-query'
import { DashboardError } from '../errors/dashboard-error'
import { dashboardKeys } from '../lib/query-keys'
import { getDashboard, type DashboardData } from '../services/get-dashboard.service'

/** A dashboard adatai: ELO, forma, utolsó meccsek. A meccs-hookok a meccs végén / visszavonásánál érvénytelenítik. */
export const useDashboard = () =>
  useQuery<DashboardData, DashboardError>({
    queryKey: dashboardKeys.data,
    queryFn: async () => {
      try {
        return await getDashboard()
      } catch (e) {
        throw DashboardError.from(e)
      }
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  })