import { Link } from '@tanstack/react-router'
import { Check, Link2Off } from 'lucide-react'
import { useState } from 'react'
import { Button } from '#/components/button'
import { FormError } from '#/components/form/field'
import { TextField } from '#/components/form/text-field'
import { useZodForm } from '#/hooks/use-zod-form'
import { resendVerification } from '../../auth.api'
import { AuthCard } from '../components/auth-card'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'
import { forgotPasswordSchema } from '../lib/schemas'

/** Lejárt megerősítő link esetén: új levél kérése az e-mail-cím megadásával. */
function ResendForm() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const form = useZodForm(forgotPasswordSchema, {
    defaultValues: { email: '' },
    onSubmit: async ({ email }) => {
      await resendVerification(email)
      setSentTo(email)
    },
  })

  if (sentTo) return <p className="au-mono text-xs font-bold">New email sent to {sentTo}. Check your inbox.</p>

  return (
    <form onSubmit={form.handleSubmit} noValidate className="text-left">
      <FormError message={form.formError} />
      <TextField label="Email" type="email" autoComplete="email" placeholder="you@darts.gg" {...form.register('email')} error={form.errors.email} />
      <Button type="submit" loading={form.submitting}>
        Send a new link
      </Button>
    </form>
  )
}

/** A levélben kapott megerősítő link oldala: ellenőrzi a linket, és jelzi az eredményt. */
export function VerifyEmailPage() {
  const { status, errorCode } = useAuthLinkStatus()

  if (status === 'checking') {
    return (
      <div role="status" className="grid place-items-center py-24">
        <span className="au-spinner" style={{ width: 40, height: 40 }} />
        <span className="sr-only">Checking your link</span>
      </div>
    )
  }

  if (status === 'ready') {
    return (
      <AuthCard
        inside
        art={
          <div className="au-badge-round" data-tone="turq">
            <Check className="size-8" strokeWidth={4} aria-hidden />
          </div>
        }
        title="Email confirmed."
        description="Your account is active."
      >
        <Link to="/" className="au-btn" data-v="primary">
          Continue
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      inside
      art={
        <div className="au-badge-round">
          <Link2Off className="size-8" strokeWidth={3} aria-hidden />
        </div>
      }
      title="Link expired."
      description={errorCode === 'otp_expired' ? 'It has expired or was already used.' : "We couldn't confirm your email."}
      footer={
        <Link to="/sign-in" className="au-link">
          Back to sign in
        </Link>
      }
    >
      <ResendForm />
    </AuthCard>
  )
}