import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { AuthCard } from '../components/auth-card'
import { CheckEmailPanel } from '../components/check-email-panel'
import { ForgotPasswordForm } from '../components/forgot-password-form'

/** Elfelejtett jelszó: e-mail megadása, utána "check your inbox" állapot. */
export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (sentTo) return <CheckEmailPanel variant="reset" email={sentTo} onChangeEmail={() => setSentTo(null)} />

  return (
    <AuthCard
      eyebrow="Forgot password"
      title="Lost your darts?"
      description="Drop your email. We'll send a link to set a new password."
      footer={
        <Link to="/sign-in" className="au-link inline-flex items-center gap-1.5">
          <ArrowLeft className="size-3.5" strokeWidth={3} aria-hidden /> Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm onSuccess={setSentTo} />
    </AuthCard>
  )
}