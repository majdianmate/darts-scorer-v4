import { createClient } from '@supabase/supabase-js'
import { getClientEnv } from '#/lib/env'

const env = getClientEnv()

/** A Supabase-kliens (belépés, tárhely, valós idejű csatornák). A böngészőben és a szerveren is ez. */
export const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)