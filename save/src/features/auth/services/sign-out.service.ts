import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../errors'
export async function signOut(scope: 'local' | 'global' | 'others' = 'local') {
  const { error } = await supabase.auth.signOut({ scope })
  if (error) throw mapAuthError(error)
}
