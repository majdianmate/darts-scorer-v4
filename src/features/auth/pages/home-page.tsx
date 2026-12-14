import { PageSpinner } from '../components/page-spinner'
import { UserAvatar } from '../components/user-avatar'
import { useCurrentUser } from '../../../hooks/use-current-user'

export function HomePage() {
  const { profile, isLoading } = useCurrentUser()
  if (isLoading || !profile) return <PageSpinner />

  return (
    <section className="brut bg-card flex items-center gap-6 rounded-2xl p-8">
      <UserAvatar user={profile} className="size-20" />
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-semibold tracking-tight">Welcome back, {profile.displayName}</h1>
        <p className="text-muted-foreground">@{profile.username} · {profile.email}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {profile.isVerified ? 'Email verified' : 'Email not verified'} · Member since{' '}
          {profile.createdAt.toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
        </p>
      </div>
    </section>
  )
}
