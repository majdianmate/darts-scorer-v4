import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { updateSquad } from '../services/update-squad.service'

interface Vars { squadId: string; name?: string; color?: string; icon?: string | null }

export function useUpdateSquad() {
  const queryClient = useQueryClient()
  return useMutation<{ id: string }, ClubError, Vars>({
    mutationFn: async (vars) => {
      try {
        return await updateSquad({ data: vars })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}