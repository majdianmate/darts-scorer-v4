import type { FormEvent } from 'react'
import { useUpdatePassword } from '../hooks/use-update-password'
import { useZodForm } from '../hooks/use-zod-form'
import { newPasswordSchema } from '../../../lib/auth.schemas'
import { AuAlert, AuButton, AuField, PasswordStrength } from './au-ui'

interface NewPasswordFormProps {
  onSuccess: () => void
  submitLabel?: string
}

/** Jelszó-visszaállító oldalon használt form. */
export function NewPasswordForm({ onSuccess, submitLabel = 'Update password' }: NewPasswordFormProps) {
  const form = useZodForm(newPasswordSchema, { password: '', confirmPassword: '' })
  const { mutate, isPending, error } = useUpdatePassword()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <AuAlert message={error.message} />}
      <AuField label="New password" type="password" autoComplete="new-password" placeholder="Make it a treble" {...form.field('password')} />
      <PasswordStrength value={form.values.password} />
      <AuField label="Confirm password" type="password" autoComplete="new-password" placeholder="Once more" {...form.field('confirmPassword')} />
      <AuButton type="submit" pending={isPending}>{submitLabel}</AuButton>
    </form>
  )
}
