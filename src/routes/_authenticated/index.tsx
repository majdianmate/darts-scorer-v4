// src/routes/_authenticated/index.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import { SignOutButton } from '#/features/auth/components/sign-out-button'

export const Route = createFileRoute('/_authenticated/')({
  component: function Home() {
    const { profile, isLoading } = useCurrentUser()
    if (isLoading) return <p>Loading…</p>
    return (
      <div className="space-y-4 p-6">
        <p>Hello {profile?.displayName} (@{profile?.username})</p>
        <SignOutButton variant="outline" />
      </div>
    )
  },
})