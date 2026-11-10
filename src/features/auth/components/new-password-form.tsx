import type { FormEvent } from 'react'
import { useUpdatePassword } from '../hooks/use-update-password'
import { useZodForm } from '../hooks/use-zod-form'
import { newPasswordSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'

interface NewPasswordFormProps {
  onSuccess: () => void
  submitLabel?: string
}

/** Jelszó-visszaállító oldalon és a beállításokban is ez a form cseréli a jelszót. */
export function NewPasswordForm({ onSuccess, submitLabel = 'Update password' }: NewPasswordFormProps) {
  const form = useZodForm(newPasswordSchema, { password: '', confirmPassword: '' })
  const { mutate, isPending, error } = useUpdatePassword()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <FormAlert message={error.message} />}
      <TextField label="New password" type="password" autoComplete="new-password" {...form.field('password')} />
      <TextField label="Repeat new password" type="password" autoComplete="new-password" {...form.field('confirmPassword')} />
      <SubmitButton pending={isPending}>{submitLabel}</SubmitButton>
    </form>
  )
}
