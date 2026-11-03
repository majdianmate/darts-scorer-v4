import { CheckCircle2, Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useResendVerification } from '../hooks/use-resend-verification'

export function ResendVerificationButton({ email }: { email: string }) {
  const { mutate, isPending, isSuccess, error } = useResendVerification()

  if (isSuccess) {
    return (
      <p className="flex items-center gap-2 text-sm">
        <CheckCircle2 aria-hidden className="h-4 w-4" /> New email sent. Check your inbox.
      </p>
    )
  }

  return (
    <div className="space-y-1">
      <Button type="button" variant="outline" size="sm" className="glass-pill gap-2 rounded-full" disabled={isPending} onClick={() => mutate(email)}>
        {isPending && <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" />}
        Resend email
      </Button>
      {error && <p className="text-sm">{error.message}</p>}
    </div>
  )
}
