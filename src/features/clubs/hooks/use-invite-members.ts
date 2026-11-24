import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { inviteMember } from '../services/invite-member.service'

interface Vars { clubId: string; userIds: string[] }
interface Result { sent: number; failed: number; firstError: string | null }

/** Több játékos meghívása. A részleges siker nem hiba, a számok visszajönnek. */
export function useInviteMembers() {
  const queryClient = useQueryClient()
  return useMutation<Result, ClubError, Vars>({
    mutationFn: async ({ clubId, userIds }) => {
      const res = await Promise.allSettled(userIds.map((userId) => inviteMember({ data: { userId, clubId } })))
      const failed = res.filter((r): r is PromiseRejectedResult => r.status === 'rejected')
      return {
        sent: res.length - failed.length,
        failed: failed.length,
        firstError: failed[0] ? ClubError.from(failed[0].reason).message : null,
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}