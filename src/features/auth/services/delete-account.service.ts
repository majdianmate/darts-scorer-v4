// features/auth/services/delete-account.service.ts
import { supabase } from '#/lib/supabase'
import { AuthError } from '../errors'
import { requireUserId } from './session.service'

export async function deleteAccount() {
  await requireUserId()

  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' })
  if (error) {
    throw new AuthError('DELETE_FAILED', 'Could not delete your account. Please try again.', {
      cause: error,
    })
  }

  // A user már nem létezik, a helyi session-t is el kell dobni (a szerver hibáját nem várjuk meg)
  await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined)
}