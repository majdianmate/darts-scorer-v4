// features/auth/services/profile.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../errors'
import { toUser } from '../lib/convert-to-user'
import type { UserType } from '../types/auth.types'
import { getSession } from './session.service'
import type { ProfileValues } from '../schemas/auth.schemas'
import { requireUserId } from './session.service'
const HEX = /^#[0-9a-fA-F]{6}$/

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

  /** A belépett user saját színe (null = nincs beállítva). */
export async function getMyColor(): Promise<string | null> {
  const userId = await requireUserId()
  const { data, error } = await supabase.from('users').select('color').eq('id', userId).single()
  if (error) throw mapAuthError(error)
  return (data as { color: string | null }).color ?? null
}

/** A saját szín mentése (#RRGGBB), null törli. */
export async function updateColor(color: string | null): Promise<string | null> {
  if (color !== null && !HEX.test(color)) throw new Error('Invalid colour')
  const userId = await requireUserId()
  const { data, error } = await supabase.from('users').update({ color }).eq('id', userId).select('color').single()
  if (error) throw mapAuthError(error)
  return (data as { color: string | null }).color ?? null
}