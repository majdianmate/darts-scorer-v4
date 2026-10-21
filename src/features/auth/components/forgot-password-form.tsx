import type { FormEvent } from 'react'
import { Mail } from 'lucide-react'
import { useRequestPasswordReset } from '../hooks/use-request-password-reset'
import { useZodForm } from '../hooks/use-zod-form'
import { forgotPasswordSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'

export function ForgotPasswordForm({ onSuccess }: { onSuccess: (email: string) => void }) {
  const form = useZodForm(forgotPasswordSchema, { email: '' })
  const { mutate, isPending, error } = useRequestPasswordReset()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess: () => onSuccess(values.email) })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && <FormAlert message={error.message} />}
      <TextField label="Email" type="email" icon={Mail} autoComplete="email" {...form.field('email')} />
      <SubmitButton pending={isPending}>Send reset link</SubmitButton>
    </form>
  )
}
