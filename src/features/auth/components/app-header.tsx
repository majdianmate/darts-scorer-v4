import { Link } from '@tanstack/react-router'
import { useCurrentUser } from '../hooks/use-current-user'
import { BrandLogo } from './brand/brand-logo'
import { UserMenu } from './user-menu'

/** A belépett user felső sávja. */
export function AppHeader() {
  const { isAdmin } = useCurrentUser()

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <BrandLogo />
          {isAdmin && (
            <Link
              to="/admin"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: 'text-sm font-medium text-foreground' }}
            >
              Admin
            </Link>
          )}
        </div>
        <UserMenu />
      </div>
    </header>
  )
}
