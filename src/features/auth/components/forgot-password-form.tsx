import type { FormEvent } from 'react'
import { useRequestPasswordReset } from '../hooks/use-request-password-reset'
import { useZodForm } from '../hooks/use-zod-form'
import { forgotPasswordSchema } from '../../../lib/auth.schemas'
import { AuAlert, AuButton, AuField } from './au-ui'

export function ForgotPasswordForm({ onSuccess }: { onSuccess: (email: string) => void }) {
  const form = useZodForm(forgotPasswordSchema, { email: '' })
  const { mutate, isPending, error } = useRequestPasswordReset()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess: () => onSuccess(values.email) })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <AuAlert message={error.message} />}
      <AuField label="Email" type="email" autoComplete="email" placeholder="you@darts.gg" {...form.field('email')} />
      <AuButton type="submit" pending={isPending}>{isPending ? 'Sending…' : 'Send reset link'}</AuButton>
    </form>
  )
}
