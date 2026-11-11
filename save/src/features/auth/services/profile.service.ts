// features/auth/services/profile.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../errors'
import { toUser } from '../lib/convert-to-user'
import type { UserType } from '../types/auth.types'
import { getSession } from './session.service'
import type { ProfileValues } from '../schemas/auth.schemas'
import { requireUserId } from './session.service'

/** select('*'): ha bővíted a Prisma sémát, ide nem kell hozzányúlni. */
export async function getProfile(userId: string): Promise<UserType> {
  const { data, error } = await supabase.from('users').select('*').eq('id', userId).single()
  if (error) throw mapAuthError(error)
  return toUser(data)
}

/** A belépett user profilja, vagy null, ha nincs belépve. */
export async function getCurrentProfile(): Promise<UserType | null> {
  const session = await getSession()
  return session ? getProfile(session.user.id) : null
}

export async function updateProfile(values: ProfileValues): Promise<UserType> {
    const userId = await requireUserId()
    const { data, error } = await supabase
      .from('users')
      .update({ name: values.name, display_name: values.displayName }) // csak a megengedett oszlopok
      .eq('id', userId)
      .select('*')
      .single()
    if (error) throw mapAuthError(error)
    return toUser(data)
  }