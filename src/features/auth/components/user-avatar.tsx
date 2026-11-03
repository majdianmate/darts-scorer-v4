import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import { cn } from '#/lib/utils'
import type { UserType } from '../types/user.types'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

interface UserAvatarProps {
  user: Pick<UserType, 'displayName' | 'image'>
  className?: string
}

export function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <Avatar className={cn('h-9 w-9', className)}>
      {user.image && <AvatarImage src={user.image} alt={user.displayName} />}
      <AvatarFallback className="bg-tint font-semibold text-white">
        {initials(user.displayName) || '?'}
      </AvatarFallback>
    </Avatar>
  )
}
