// features/auth/components/resend-verification-button.tsx
import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useResendVerification } from '../hooks/use-resend-verification'

export function ResendVerificationButton({ email }: { email: string }) {
  const { mutate, isPending, isSuccess, error } = useResendVerification()

  if (isSuccess) return <p className="text-sm">Verification email sent. Check your inbox.</p>

  return (
    <div className="space-y-1">
      <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={() => mutate(email)}>
        {isPending && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
        Resend verification email
      </Button>
      {error && <p className="text-sm">{error.message}</p>}
    </div>
  )
}