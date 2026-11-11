import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { OnboardingForm } from '../components/onboarding-form'
import { PageSpinner } from '../components/page-spinner'
import { useCurrentUser } from '../hooks/use-current-user'

export function OnboardingPage() {
  const { profile, isLoading } = useCurrentUser()
  const navigate = useNavigate()

  // Aki már kész van, annak nincs itt dolga
  useEffect(() => {
    if (profile?.isOnboarded) navigate({ to: '/', replace: true })
  }, [profile?.isOnboarded, navigate])

  if (isLoading || !profile) return <PageSpinner />

  return (
    <AuthCard
      title="Finish your profile"
      description="We picked a username from your account. Change it now if you like, it can't be changed later."
    >
      <OnboardingForm profile={profile} onSuccess={() => navigate({ to: '/' })} />
    </AuthCard>
  )
}
