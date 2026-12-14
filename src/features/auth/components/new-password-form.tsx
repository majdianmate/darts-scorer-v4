import { Button } from '#/components/button'
import { FormError } from '#/components/form/field'
import { PasswordField } from '#/components/form/password-field'
import { PasswordStrength } from '#/components/form/password-strength'
import { useZodForm } from '#/hooks/use-zod-form'
import { updatePassword } from '../../auth.api'
import { newPasswordSchema } from '../lib/schemas'

interface NewPasswordFormProps {
  onSuccess: () => void
  submitLabel?: string
}

/** Új jelszó megadása (a jelszó-visszaállító oldalon, később a beállításokban is). */
export function NewPasswordForm({ onSuccess, submitLabel = 'Update password' }: NewPasswordFormProps) {
  const form = useZodForm(newPasswordSchema, {
    defaultValues: { password: '', confirmPassword: '' },
    onSubmit: async (values) => {
      await updatePassword(values)
      onSuccess()
    },
  })

  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <FormError message={form.formError} />
      <PasswordField label="New password" autoComplete="new-password" placeholder="Make it a treble" {...form.register('password')} error={form.errors.password} />
      <PasswordStrength value={form.values.password} />
      <PasswordField label="Confirm password" autoComplete="new-password" placeholder="Once more" {...form.register('confirmPassword')} error={form.errors.confirmPassword} />
      <Button type="submit" loading={form.submitting}>
        {submitLabel}
      </Button>
    </form>
  )
}