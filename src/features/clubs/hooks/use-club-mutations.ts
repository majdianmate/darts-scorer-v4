import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ClubError } from '../errors'
import { clubKeys } from '../lib/query-keys'
import { withClubError } from '../lib/with-club-error'
import * as api from '../services/clubs.service'
import type { CreateClubInput, CreateClubResult, NewGuest, SquadInput, UpdateClubInput, UpdateSquadInput } from '../types/club.types'

// Bármelyik művelet után az összes klub-lekérdezés frissül (listák, számok, tag-előnézetek, meghívók).
// Csak az éppen használt lekérdezések töltődnek újra, így ez olcsó.
function useClubMutation<V, R = void>(fn: (vars: V) => Promise<R>) {
  const queryClient = useQueryClient()
  return useMutation<R, ClubError, V>({
    mutationFn: withClubError(fn),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}

interface MemberVars { memberId: string; clubId: string }

// Klub
export const useCreateClub = () => useClubMutation<CreateClubInput, CreateClubResult>(api.createClub)
export const useUpdateClub = () => useClubMutation<UpdateClubInput>(api.updateClub)
export const useDeleteClub = () => useClubMutation<string>(api.deleteClub)                 // clubId
export const useLeaveClub = () => useClubMutation<string>(api.leaveClub)                   // clubId

// Tagok
export const useInviteMember = () => useClubMutation<{ userId: string; clubId: string }, string>((v) => api.inviteMember(v.userId, v.clubId))
export const useRemoveMember = () => useClubMutation<MemberVars>((v) => api.removeMember(v.memberId, v.clubId))
export const usePromoteMember = () => useClubMutation<MemberVars>((v) => api.promoteToCaptain(v.memberId, v.clubId))
export const useDemoteMember = () => useClubMutation<MemberVars>((v) => api.demoteFromCaptain(v.memberId, v.clubId))
export const useTransferLeadership = () => useClubMutation<MemberVars>((v) => api.transferLeadership(v.memberId, v.clubId))

// Meghívók
export const useAcceptClubInvite = () => useClubMutation<string, string>(api.acceptInvite)  // memberId -> clubId
export const useRejectClubInvite = () => useClubMutation<string>(api.rejectInvite)          // memberId
export const useWithdrawClubInvite = () => useClubMutation<string>(api.withdrawInvite)      // memberId

// Csapatok
export const useCreateSquad = () => useClubMutation<{ clubId: string } & SquadInput, string>(({ clubId, ...input }) => api.createSquad(clubId, input))
export const useUpdateSquad = () => useClubMutation<UpdateSquadInput>(api.updateSquad)
export const useRemoveSquad = () => useClubMutation<string>(api.removeSquad)                // squadId
export const useAddMemberToSquad = () => useClubMutation<{ memberId: string; squadId: string }>((v) => api.addMemberToSquad(v.memberId, v.squadId))
export const useRemoveMemberFromSquad = () => useClubMutation<{ memberId: string; squadId: string }>((v) => api.removeMemberFromSquad(v.memberId, v.squadId))

// Vendégek
export const useAddGuest = () => useClubMutation<{ name: string; clubId: string }, NewGuest>((v) => api.addGuest(v.name, v.clubId))
export const useRemoveGuest = () => useClubMutation<string>(api.removeGuest)                // memberId
export const useUpdateGuest = () => useClubMutation<{ memberId: string; name: string }>((v) => api.updateGuest(v.memberId, v.name))
export const useClaimGuest = () => useClubMutation<string, string>(api.claimGuest)         // joinCode -> clubId
