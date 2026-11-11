import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../errors'

/** Szabad-e a username? (a `username_available` RPC-t hívja, amit az anon is elérhet) */
export async function checkUsernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('username_available', { u: username })
  if (error) throw mapAuthError(error)
  return Boolean(data)
}
