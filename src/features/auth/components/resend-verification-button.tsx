import { useResendVerification } from '../hooks/use-resend-verification'

export function ResendVerificationButton({ email }: { email: string }) {
  const { mutate, isPending, isSuccess, error } = useResendVerification()

  if (isSuccess) return <p className="text-sm">New email sent. Check your inbox.</p>

  return (
    <div className="space-y-1">
      <button type="button" className="brut-sm brut-press rounded-xl bg-card font-bold h-9 px-4 text-sm" disabled={isPending} onClick={() => mutate(email)}>
        {isPending ? 'Sending…' : 'Resend email'}
      </button>
      {error && <p className="text-sm text-destructive">{error.message}</p>}
    </div>
  )
}
