import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Skeleton } from '#/components/ui/skeleton'
import { PlayerCard } from '../components/player-card'
import { useCurrentUser } from '../hooks/use-current-user'

export function HomePage() {
  const { profile, isAdmin, isLoading } = useCurrentUser()

  if (isLoading || !profile) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">Welcome back, {profile.displayName}</h1>

      <PlayerCard profile={profile} />

      <div className="grid gap-4 sm:grid-cols-2">
        <QuickLink to="/settings" title="Account settings" description="Change your picture, name or password." />
        {isAdmin && <QuickLink to="/admin" title="Manage users" description="See everyone and manage admin access." />}
      </div>
    </div>
  )
}

function QuickLink({ to, title, description }: { to: '/settings' | '/admin'; title: string; description: string }) {
  return (
    <Link
      to={to}
      className="group flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors hover:bg-muted/50"
    >
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
