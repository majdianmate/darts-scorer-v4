// features/auth/components/new-password-form.tsx
// Két helyen használjuk: jelszó-visszaállító oldal és beállítások.
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useUpdatePassword } from '../hooks/use-update-password'
import { useZodForm } from '../hooks/use-zod-form'
import { newPasswordSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { PasswordField } from './password-field'

interface NewPasswordFormProps {
  onSuccess: () => void
  submitLabel?: string
}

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
      <PasswordField label="New password" autoComplete="new-password" {...form.field('password')} />
      <PasswordField
        label="Repeat new password"
        autoComplete="new-password"
        {...form.field('confirmPassword')}
      />
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {submitLabel}
      </Button>
    </form>
  )
}