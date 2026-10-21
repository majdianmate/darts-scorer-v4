// features/auth/components/forgot-password-form.tsx
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useRequestPasswordReset } from '../hooks/use-request-password-reset'
import { useZodForm } from '../hooks/use-zod-form'
import { forgotPasswordSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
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
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <FormAlert message={error.message} />}
      <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Send reset link
      </Button>
    </form>
  )
}