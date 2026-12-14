// features/auth/hooks/use-complete-onboarding.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { authKeys } from '../../../lib/auth-query-keys'
import { withAuthError } from '../lib/with-auth-error'
import type { OnboardingValues } from '../../../lib/auth.schemas'
import { completeOnboarding } from '../services/onboarding.service'

export function useCompleteOnboarding() {
  const queryClient = useQueryClient()
  return useMutation<void, AuthError, OnboardingValues>({
    mutationFn: withAuthError(completeOnboarding),
    // A promise-t visszaadjuk: a mutáció addig nem "kész", amíg a profil újra nem töltődött.
    // Így a gate nem látja a régi (isOnboarded: false) állapotot, és nincs átirányítási hurok.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.profiles }),
  })
}