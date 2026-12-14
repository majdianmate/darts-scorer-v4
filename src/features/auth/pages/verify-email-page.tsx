import { useState, type FormEvent } from 'react'
import { Check, Link2Off } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { AuAlert, AuButton, AuField, auButtonClass } from '../components/au-ui'
import { AuthCard } from '../components/auth-card'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'
import { useResendVerification } from '../hooks/use-resend-verification'
import { useZodForm } from '../hooks/use-zod-form'
import { forgotPasswordSchema } from '../../../lib/auth.schemas'

function ResendForm() {
  const form = useZodForm(forgotPasswordSchema, { email: '' })
  const { mutate, isPending, isSuccess, error } = useResendVerification()
  const [sent, setSent] = useState('')

  if (isSuccess) return <p className="au-mono text-xs font-bold">New email sent to {sent}. Check your inbox.</p>

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) { setSent(values.email); mutate(values.email) }
  }

  return (
    <form onSubmit={submit} noValidate className="text-left">
      {error && <AuAlert message={error.message} />}
      <AuField label="Email" type="email" autoComplete="email" placeholder="you@darts.gg" {...form.field('email')} />
      <AuButton type="submit" pending={isPending}>Send a new link</AuButton>
    </form>
  )
}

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
      <AuthCard inside art={<div className="au-badge-round" data-tone="turq"><Check className="size-8" strokeWidth={4} aria-hidden /></div>} title="Email confirmed." description="Your account is active.">
        <Link to="/" className={auButtonClass} data-v="primary">Continue</Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      inside
      art={<div className="au-badge-round"><Link2Off className="size-8" strokeWidth={3} aria-hidden /></div>}
      title="Link expired."
      description={errorCode === 'otp_expired' ? 'It has expired or was already used.' : "We couldn't confirm your email."}
      footer={<Link to="/sign-in" className="au-link">Back to sign in</Link>}
    >
      <ResendForm />
    </AuthCard>
  )
}
