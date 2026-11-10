import type { UserType } from '../types/user.types'
import { cn } from '#/lib/utils'

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')

/** Profilkép, vagy a kezdőbetűk. A méretet a className adja (pl. "size-9"). */
export function UserAvatar({ user, className = 'size-9' }: { user: Pick<UserType, 'displayName' | 'image'>; className?: string }) {
  if (user.image) {
    return <img src={user.image} alt={user.displayName} className={cn(className, 'shrink-0 rounded-full border-2 border-foreground object-cover')} />
  }
  return (
    <span className={cn(className, 'flex shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-primary text-sm font-extrabold text-primary-foreground')}>
      {initials(user.displayName) || '?'}
    </span>
  )
}
