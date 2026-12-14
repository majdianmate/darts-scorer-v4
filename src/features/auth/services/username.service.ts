import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../../../lib/errors'

/** Szabad-e a felhasználónév (a DB username_available függvénye, kis/nagybetű-független). */
export async function isUsernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('username_available', { u: username })
  if (error) throw mapAuthError(error)
  return !!data
}
