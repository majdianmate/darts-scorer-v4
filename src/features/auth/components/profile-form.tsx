// features/auth/components/profile-form.tsx
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { useUpdateProfile } from '../hooks/use-update-profile'
import { useZodForm } from '../hooks/use-zod-form'
import { profileSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { TextField } from './text-field'
import type { UserType } from '../types/auth.types'

export function ProfileForm({ profile }: { profile: UserType }) {
  const form = useZodForm(profileSchema, { name: profile.name, displayName: profile.displayName })
  const { mutate, isPending, error } = useUpdateProfile()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess: () => toast.success('Profile updated') })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <FormAlert message={error.message} />}
      <TextField label="Full name" autoComplete="name" {...form.field('name')} />
      <TextField label="Display name" autoComplete="nickname" {...form.field('displayName')} />
      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save changes
      </Button>
    </form>
  )
}