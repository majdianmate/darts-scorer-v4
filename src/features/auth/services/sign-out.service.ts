// features/auth/services/sign-out.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../errors'

/**
 * scope 'local': csak ez az eszköz/böngésző lép ki (alapértelmezett)
 * scope 'global': minden eszközön érvényteleníti a munkameneteket
 */
export async function signOut(scope: 'local' | 'global' = 'local') {
  const { error } = await supabase.auth.signOut({ scope })
  if (error) throw mapAuthError(error)
}