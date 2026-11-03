import { Link } from '@tanstack/react-router'
import { useCurrentUser } from '../hooks/use-current-user'
import { BrandLogo } from './brand/brand-logo'
import { UserMenu } from './user-menu'

/** A belépett user felső sávja. */
export function AppHeader() {
  const { isAdmin } = useCurrentUser()

  return (
    <header className="sticky top-0 z-40 px-4 pt-3">
      <div className="glass mx-auto flex h-16 w-full max-w-5xl items-center justify-between rounded-full pl-4 pr-3">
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
