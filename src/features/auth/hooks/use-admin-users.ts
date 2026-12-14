// features/auth/hooks/use-admin-users.ts
import { useQuery } from '@tanstack/react-query'
import { adminKeys } from '../../../lib/auth-query-keys'
import { listUsers } from '../services/admin.service'

export const useAdminUsers = () => useQuery({ queryKey: adminKeys.users, queryFn: listUsers })