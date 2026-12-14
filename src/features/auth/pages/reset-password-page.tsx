import { Link, useRouter } from '@tanstack/react-router'
import { Check, Clock } from 'lucide-react'
import { useState } from 'react'
import { Button } from '#/components/button'
import { AuthCard } from '../components/auth-card'
import { NewPasswordForm } from '../components/new-password-form'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'

/** A levélben kapott jelszó-visszaállító link oldala: ellenőrzi a linket, új jelszót kér, majd belép. */
export function ResetPasswordPage() {
  const { status } = useAuthLinkStatus()
  const router = useRouter()
  const [saved, setSaved] = useState(false)

  if (status === 'checking') {
    return (
      <div role="status" className="grid place-items-center py-24">
        <span className="au-spinner" style={{ width: 40, height: 40 }} />
        <span className="sr-only">Checking your link</span>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <AuthCard
        inside
        art={
          <div className="au-badge-round">
            <Clock className="size-8" strokeWidth={3} aria-hidden />
          </div>
        }
        title="Link expired."
        description="Reset links last 1 hour. Grab a new one and throw again."
        footer={
          <Link to="/sign-in" className="au-link">
            Back to sign in
          </Link>
        }
      >
        <Link to="/forgot-password" className="au-btn" data-v="primary">
          Request a new link
        </Link>
      </AuthCard>
    )
  }

  if (saved) {
    return (
      <AuthCard
        inside
        art={
          <div className="au-badge-round" data-tone="turq">
            <Check className="size-8" strokeWidth={4} aria-hidden />
          </div>
        }
        title="Password saved."
        description="You're signed in. Time to throw."
      >
        <Button size="lg" onClick={() => router.history.push('/')}>
          Let's play
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow="Reset password" title="New set of darts." description="Pick a password you can actually remember.">
      <NewPasswordForm submitLabel="Save password" onSuccess={() => setSaved(true)} />
    </AuthCard>
  )
}