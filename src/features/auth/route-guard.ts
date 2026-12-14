import { redirect } from '@tanstack/react-router'
import { getSession } from '../auth.api'

/** Védett oldalhoz: ha nincs belépve, a /sign-in-re dob, és megjegyzi, hova akart menni. A route-ban a `beforeLoad`-ba kell kötni. */
export async function requireAuth(location: { href: string }) {
  const session = await getSession()
  if (!session) throw redirect({ to: '/sign-in', search: { redirect: location.href } })
  return { session } // bekerül a route context-be
}

/** Csak vendégeknek való oldalhoz (sign-in, sign-up): ha már be van lépve, a főoldalra dob. */
export async function requireGuest() {
  const session = await getSession()
  if (session) throw redirect({ to: '/' })
}