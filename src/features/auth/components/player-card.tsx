import { DartboardArt } from './brand/dartboard-art'
import { UserAvatar } from './user-avatar'
import type { UserType } from '../types/user.types'

/** A belépett user "játékoskártyája" a főoldalon. */
export function PlayerCard({ profile }: { profile: UserType }) {
  const status = [profile.isVerified ? 'Verified' : 'Not verified', profile.isAdmin ? 'Admin' : null]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="relative overflow-hidden rounded-2xl bg-board-green p-6 text-board-cream sm:p-8">
      <DartboardArt className="pointer-events-none absolute -right-24 -top-24 w-72 opacity-60 sm:opacity-90" />

      <div className="relative flex items-center gap-5">
        <UserAvatar user={profile} className="h-20 w-20 text-2xl ring-2 ring-board-brass" />
        <div className="min-w-0">
          <p className="truncate font-display text-3xl font-bold tracking-tight">{profile.displayName}</p>
          <p className="truncate text-board-cream/70">@{profile.username}</p>
        </div>
      </div>

      <dl className="relative mt-8 grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-board-cream/60">Email</dt>
          <dd className="break-all font-medium">{profile.email}</dd>
        </div>
        <div>
          <dt className="text-board-cream/60">Member since</dt>
          <dd className="font-medium">
            {profile.createdAt.toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
          </dd>
        </div>
        <div>
          <dt className="text-board-cream/60">Status</dt>
          <dd className="font-medium">{status}</dd>
        </div>
      </dl>
    </div>
  )
}
