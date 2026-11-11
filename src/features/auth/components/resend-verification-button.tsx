import { useResendVerification } from '../hooks/use-resend-verification'
import { AuButton } from './au-ui'

export function ResendVerificationButton({ email }: { email: string }) {
  const { mutate, isPending, isSuccess, error } = useResendVerification()

  if (isSuccess) return <p className="au-mono text-xs font-bold">New email sent. Check your inbox.</p>

  return (
    <div className="space-y-1">
      <AuButton size="sm" auto variant="secondary" pending={isPending} onClick={() => mutate(email)}>
        Resend email
      </AuButton>
      {error && <p className="text-xs font-bold">{error.message}</p>}
    </div>
  )
}
