import type { UserType } from '../../../lib/auth.types'
import { UserAvatar } from './user-avatar'

/** A belépett user kártyája a főoldalon (üveg, színes fénnyel). */
export function PlayerCard({ profile }: { profile: UserType }) {
  const status = [profile.isVerified ? 'Verified' : 'Not verified', profile.isAdmin ? 'Admin' : null]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-tint/30 blur-3xl"
      />

      <div className="relative flex items-center gap-5">
        <UserAvatar user={profile} className="h-20 w-20 text-2xl ring-4 ring-white/60 dark:ring-white/15" />
        <div className="min-w-0">
          <p className="truncate text-3xl font-semibold tracking-tight">{profile.displayName}</p>
          <p className="truncate text-muted-foreground">@{profile.username}</p>
        </div>
      </div>

      <dl className="relative mt-8 grid gap-4 text-sm sm:grid-cols-3">
        <div className="glass-pill rounded-2xl p-3">
          <dt className="text-muted-foreground">Email</dt>
          <dd className="break-all font-medium">{profile.email}</dd>
        </div>
        <div className="glass-pill rounded-2xl p-3">
          <dt className="text-muted-foreground">Member since</dt>
          <dd className="font-medium">
            {profile.createdAt.toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
          </dd>
        </div>
        <div className="glass-pill rounded-2xl p-3">
          <dt className="text-muted-foreground">Status</dt>
          <dd className="font-medium">{status}</dd>
        </div>
      </dl>
    </div>
  )
}
