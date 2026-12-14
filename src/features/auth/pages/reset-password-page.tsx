import { useState } from 'react'
import { Check, Clock } from 'lucide-react'
import { Link, useNavigate } from '@tanstack/react-router'
import { AuButton, auButtonClass } from '../components/au-ui'
import { AuthCard } from '../components/auth-card'
import { NewPasswordForm } from '../components/new-password-form'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'
import { usePoster } from '../lib/poster-store'

export function ResetPasswordPage() {
  const { status } = useAuthLinkStatus()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)

  usePoster(
    status === 'error'
      ? { word: '701', headline: 'Fresh\nflights.', stickers: [{ text: 'Lock it in', tone: 'turq', pos: 'br' }] }
      : null,
  )

  if (status === 'checking') {
    return (
      <div role="status" className="grid place-items-center py-24">
        <span className="au-spinner size-10" style={{ width: 40, height: 40 }} />
        <span className="sr-only">Checking your link</span>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <AuthCard
        inside
        art={<div className="au-badge-round"><Clock className="size-8" strokeWidth={3} aria-hidden /></div>}
        title="Link expired."
        description="Reset links last 1 hour. Grab a new one and throw again."
        footer={<Link to="/sign-in" className="au-link">Back to sign in</Link>}
      >
        <Link to="/forgot-password" className={auButtonClass} data-v="primary">Request a new link</Link>
      </AuthCard>
    )
  }

  if (saved) {
    return (
      <AuthCard inside art={<div className="au-badge-round" data-tone="turq"><Check className="size-8" strokeWidth={4} aria-hidden /></div>} title="Password saved." description="You're signed in. Time to throw.">
        <AuButton size="lg" onClick={() => navigate({ to: '/' })}>Let's play</AuButton>
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow="Reset password" title="New set of darts." description="Pick a password you can actually remember.">
      <NewPasswordForm submitLabel="Save password" onSuccess={() => setSaved(true)} />
    </AuthCard>
  )
}
