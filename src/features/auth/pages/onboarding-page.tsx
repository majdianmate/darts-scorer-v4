// features/auth/pages/onboarding-page.tsx
import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { AuthCard } from '../components/auth-card'
import { OnboardingForm } from '../components/onboarding-form'
import { useCurrentUser } from '../hooks/use-current-user'

export function OnboardingPage() {
  const { profile, isLoading } = useCurrentUser()
  const navigate = useNavigate()

  // Aki már kész van, annak nincs itt dolga
  useEffect(() => {
    if (profile?.isOnboarded) navigate({ to: '/', replace: true })
  }, [profile?.isOnboarded, navigate])

  if (isLoading || !profile) {
    return <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
  }

  return (
    <AuthCard title="Finish setting up" description="Choose how others will see you">
      <OnboardingForm profile={profile} onSuccess={() => navigate({ to: '/' })} />
    </AuthCard>
  )
}