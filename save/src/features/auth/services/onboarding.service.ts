// features/auth/services/onboarding.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../errors'
import type { OnboardingValues } from '../schemas/auth.schemas'
import { requireUserId } from './session.service'

export async function completeOnboarding({ username, displayName }: OnboardingValues) {
  await requireUserId()
  const { error } = await supabase.rpc('complete_onboarding', {
    p_username: username,
    p_display_name: displayName,
  })
  if (error) throw mapAuthError(error) // foglalt username -> 23505 -> USERNAME_TAKEN
}