// features/auth/components/resend-verification-form.tsx
// (lejárt linknél: e-mail megadása és új levél kérése)
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useResendVerification } from '../hooks/use-resend-verification'
import { useZodForm } from '../hooks/use-zod-form'
import { forgotPasswordSchema } from '../schemas/auth.schemas' // csak egy email mező kell
import { FormAlert } from './form-alert'
import { TextField } from './text-field'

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
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {error && <FormAlert message={error.message} />}
      <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
      <Button type="submit" variant="outline" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Send a new link
      </Button>
    </form>
  )
}