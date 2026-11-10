import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { FriendError } from '../errors'
import { friendKeys } from '../lib/query-keys'
import { withFriendError } from '../lib/with-friend-error'
import { acceptRequest, blockUser, cancelRequest, declineRequest, removeFriend, sendRequest, unblockUser } from '../services/friends.service'

// Bármelyik művelet után az összes barát-lekérdezés frissül (listák, számok, keresési viszonyok).
function useFriendMutation(fn: (id: string) => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation<void, FriendError, string>({
    mutationFn: withFriendError(fn),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: friendKeys.all }),
  })
}

export const useSendRequest = () => useFriendMutation(sendRequest)       // userId
export const useAcceptRequest = () => useFriendMutation(acceptRequest)   // requestId
export const useDeclineRequest = () => useFriendMutation(declineRequest) // requestId
export const useCancelRequest = () => useFriendMutation(cancelRequest)   // requestId
export const useRemoveFriend = () => useFriendMutation(removeFriend)     // userId
export const useBlockUser = () => useFriendMutation(blockUser)           // userId
export const useUnblockUser = () => useFriendMutation(unblockUser)       // userId
