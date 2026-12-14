import { Link } from '@tanstack/react-router'
import { LogOut, Settings, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { Skeleton } from '#/components/ui/skeleton'
import { useCurrentUser } from '../../../hooks/use-current-user'
import { useSignOut } from '../hooks/use-sign-out'
import { UserAvatar } from './user-avatar'

export function UserMenu() {
  const { profile, isAdmin, isLoading } = useCurrentUser()
  const signOut = useSignOut()

  if (isLoading || !profile) return <Skeleton className="h-9 w-9 rounded-full" />

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="glass-pill h-11 gap-2 rounded-full pl-1 pr-3">
          <UserAvatar user={profile} className="h-8 w-8" />
          <span className="hidden max-w-[10rem] truncate text-sm font-medium sm:inline">{profile.displayName}</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="glass w-64 rounded-2xl p-1.5">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-medium">{profile.displayName}</p>
          <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings" className="gap-2">
            <Settings aria-hidden className="h-4 w-4" />
            Settings
          </Link>
        </DropdownMenuItem>
        {isAdmin && (
          <DropdownMenuItem asChild>
            <Link to="/admin" className="gap-2">
              <ShieldCheck aria-hidden className="h-4 w-4" />
              Admin
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="gap-2"
          onSelect={() => signOut.mutate(undefined, { onError: (e) => toast.error(e.message) })}
        >
          <LogOut aria-hidden className="h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
