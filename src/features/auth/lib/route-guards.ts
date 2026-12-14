// features/auth/lib/route-guards.ts
import { redirect } from '@tanstack/react-router'
import { getSession } from '../../../server/session.service'
import { getCurrentProfile } from '../../../server/profile.service'

/** Védett route-hoz. Ha nincs belépve, a /sign-in-re dob. */
export async function requireAuth(location: { href: string }) {
  const session = await getSession()
  if (!session) {
    throw redirect({ to: '/sign-in', search: { redirect: location.href } })
  }
  return { session } // bekerül a route context-be
}

/** Csak vendégeknek való oldalhoz (sign-in, sign-up). */
export async function requireGuest() {
  const session = await getSession()
  if (session) throw redirect({ to: '/' })
}

export async function requireAdmin() {
    const profile = await getCurrentProfile()
    if (!profile?.isAdmin) throw redirect({ to: '/' })
    return { profile }
  }