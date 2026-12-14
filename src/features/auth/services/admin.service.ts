// features/auth/services/admin.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../../../lib/errors'
import { toUser } from '../../../lib/convert-to-user'
import type { UserType } from '../../../lib/auth.types'
import { requireUserId } from '../../../server/session.service'

/** Az RLS miatt csak admin kap vissza minden sort, mások csak a sajátjukat. */
export async function listUsers(): Promise<UserType[]> {
  await requireUserId()
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw mapAuthError(error)
  return data.map(toUser)
}

export async function setUserAdmin(input: { userId: string; isAdmin: boolean }) {
  await requireUserId()
  const { error } = await supabase.rpc('set_user_admin', {
    target: input.userId,
    value: input.isAdmin,
  })
  if (error) throw mapAuthError(error)
}