import { createKeys } from '#/lib/query-keys'

/** A felhasználó profilja: a `public.users` tábla azon mezői, amelyeket az app mutat. */
export interface Profile {
  id: string
  email: string
  name: string
  displayName: string
  username: string
  image: string | null
  color: string | null
  isAdmin: boolean
  isVerified: boolean
  isOnboarded: boolean
  createdAt: Date
}

export const profileKeys = createKeys('profile')