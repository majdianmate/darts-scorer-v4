import type { FormEvent } from 'react'
import { useUpdatePassword } from '../hooks/use-update-password'
import { useZodForm } from '../hooks/use-zod-form'
import { newPasswordSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { PasswordField } from './password-field'
import { SubmitButton } from './submit-button'

interface NewPasswordFormProps {
  onSuccess: () => void
  submitLabel?: string
  /** true: a gomb nem tölti ki a teljes szélességet (beállítások oldalon) */
  compact?: boolean
}

/** Jelszó-visszaállító oldalon és a beállításokban is ez a form cseréli a jelszót. */
export function NewPasswordForm({ onSuccess, submitLabel = 'Update password', compact = false }: NewPasswordFormProps) {
  const form = useZodForm(newPasswordSchema, { password: '', confirmPassword: '' })
  const { mutate, isPending, error } = useUpdatePassword()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && <FormAlert message={error.message} />}
      <PasswordField label="New password" autoComplete="new-password" showStrength {...form.field('password')} />
      <PasswordField label="Repeat new password" autoComplete="new-password" {...form.field('confirmPassword')} />
      <SubmitButton pending={isPending} className={compact ? 'w-auto px-6' : undefined}>
        {submitLabel}
      </SubmitButton>
    </form>
  )
}
