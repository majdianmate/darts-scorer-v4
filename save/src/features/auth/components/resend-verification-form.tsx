import type { FormEvent } from 'react'
import { useResendVerification } from '../hooks/use-resend-verification'
import { useZodForm } from '../hooks/use-zod-form'
import { forgotPasswordSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'

/** Lejárt megerősítő linknél: e-mail megadása és új levél kérése. */
export function ResendVerificationForm() {
  const form = useZodForm(forgotPasswordSchema, { email: '' })
  const { mutate, isPending, isSuccess, error } = useResendVerification()

  if (isSuccess) return <p className="text-sm">New email sent. Check your inbox.</p>

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values.email)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <FormAlert message={error.message} />}
      <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
      <SubmitButton pending={isPending}>Send a new link</SubmitButton>
    </form>
  )
}
