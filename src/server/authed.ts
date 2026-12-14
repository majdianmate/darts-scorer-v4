import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { supabase } from '#/lib/supabase'
import { prisma } from '#/server/db'
import { authenticate } from '#/server/authenticate'

/**
 * "Csak bejelentkezett (és onboardolt) felhasználó": minden védett szerver-függvény ezt használja.
 *
 *   export const claimDaily = createServerFn({ method: 'POST' })
 *     .middleware([authed])
 *     .handler(async ({ context: { me } }) => { ... })   // `me` = a hívó azonosítója
 *
 * Fontos: a `createServerFn(...)` hívást mindig a függvény helyén írd ki, ne csomagold be segédfüggvénybe:
 * a fordító ebből ismeri fel, hogy a törzs csak a szerveren fut, és ezt nem küldi le a böngészőnek.
 */
export const authed = createMiddleware({ type: 'function' })
  // BÖNGÉSZŐ: a belépett felhasználó tokenjét elküldi a kéréssel
  .client(async ({ next }) => {
    const { data } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }))
    const token = data.session?.access_token
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} })
  })
  // SZERVER: ellenőrzi a tokent, és betölti, ki a hívó
  .server(async ({ next }) => {
    const me = await authenticate(getRequestHeader('authorization'), {
      userIdFromToken: async (token) => {
        const { data, error } = await supabase.auth.getUser(token)
        return error || !data.user ? null : data.user.id
      },
      findProfile: (id) => prisma.user.findUnique({ where: { id }, select: { isOnboarded: true } }),
    })
    return next({ context: { me } })
  })