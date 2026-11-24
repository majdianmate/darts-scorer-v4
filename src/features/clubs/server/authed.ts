import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { ClubError } from '../errors/club-error'
import { getSession } from '#/features/auth/services/session.service'
import { supabase } from '#/lib/supabase'
import { prisma } from '#/db'

export const authed = createMiddleware({ type: 'function' })
  // KLIENS: a böngészőben lévő session tokent elküldi a kéréssel
  .client(async ({ next }) => {
    const session = await getSession().catch(() => null)
    return next({
      headers: session ? { Authorization: `Bearer ${session.access_token}` } : {},
    })
  })
  // SZERVER: ellenőrzi a tokent, betölti a usert
  .server(async ({ next }) => {
    const token = getRequestHeader('authorization')?.replace(/^Bearer\s+/i, '')
    if (!token) throw new ClubError('UNAUTHENTICATED')

    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data.user) throw new ClubError('UNAUTHENTICATED')
    const userId = data.user.id

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { isOnboarded: true } })
    if (!user) throw new ClubError('UNAUTHENTICATED')
    if (!user.isOnboarded) throw new ClubError('FORBIDDEN')

    return next({ context: { me: userId } })
  })