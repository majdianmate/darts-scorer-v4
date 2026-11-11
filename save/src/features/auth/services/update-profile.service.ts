// features/auth/services/update-profile.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../errors'
import { requireUserId } from './session.service'

export async function updateDisplayName(displayName: string) {
  const userId = await requireUserId() // nincs belépve -> UNAUTHENTICATED
  const { error } = await supabase
    .from('users')
    .update({ display_name: displayName })
    .eq('id', userId)
  if (error) throw mapAuthError(error)
}