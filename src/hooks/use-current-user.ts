// features/auth/hooks/use-current-user.ts
import { useProfile } from './use-profile'
import { useSession } from './use-session'

export function useCurrentUser() {
  const { data: session, isPending: sessionPending } = useSession()
  const userId = session?.user.id
  const { data: profile, isPending: profilePending } = useProfile(userId)

  return {
    session: session ?? null,
    authUser: session?.user ?? null, // Supabase auth user (id, email, metadata)
    profile: profile ?? null,        // public.users sor (UserType)
    isAuthenticated: !!session,
    isAdmin: profile?.isAdmin ?? false,
    isLoading: sessionPending || (!!userId && profilePending),
  }
}