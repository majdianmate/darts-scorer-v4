import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { supabase } from '#/lib/supabase'
import { prisma } from '#/server/db'
import { authenticate, requireOnboarded } from '#/server/authenticate'

/**
 * KÉT BELÉPÉS-ELLENŐRZÉS a szerver-függvényekhez:
 *
 *   signedIn: be van lépve (az onboardingja lehet még kész nem). Csak az onboardinghoz és a saját profil lekéréséhez kell.
 *   authed:   be van lépve ÉS befejezte az onboardingot. Minden más szerver-függvény ezt használja.
 *
 *   export const claimDaily = createServerFn({ method: 'POST' })
 *     .middleware([authed])
 *     .handler(async ({ context: { me } }) => { ... })   // `me` = a hívó azonosítója
 *
 * Fontos: a `createServerFn(...)` hívást mindig a függvény helyén írd ki, ne csomagold be segédfüggvénybe:
 * a fordító ebből ismeri fel, hogy a törzs csak a szerveren fut, és ezt nem küldi le a böngészőnek.
 */
export const signedIn = createMiddleware({ type: 'function' })
  // BÖNGÉSZŐ: a belépett felhasználó tokenjét elküldi a kéréssel
  .client(async ({ next }) => {
    const { data } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }))
    const token = data.session?.access_token
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} })
  })
  // SZERVER: ellenőrzi a tokent, és betölti, ki a hívó
  .server(async ({ next }) => {
    const caller = await authenticate(getRequestHeader('authorization'), {
      userIdFromToken: async (token) => {
        const { data, error } = await supabase.auth.getUser(token)
        return error || !data.user ? null : data.user.id
      },
      findProfile: (id) => prisma.user.findUnique({ where: { id }, select: { isOnboarded: true } }),
    })
    return next({ context: { me: caller.userId, isOnboarded: caller.isOnboarded } })
  })

export const authed = createMiddleware({ type: 'function' })
  .middleware([signedIn])
  .server(async ({ next, context }) => {
    requireOnboarded({ userId: context.me, isOnboarded: context.isOnboarded })
    return next()
  })