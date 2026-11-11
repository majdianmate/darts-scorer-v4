import { Link } from '@tanstack/react-router'
import { ResendVerificationButton } from './resend-verification-button'

export function CheckEmailNotice({ email }: { email: string }) {
  return (
    <div className="space-y-5">
      <p className="text-muted-foreground">
        We sent a confirmation link to <span className="font-medium text-foreground">{email}</span>. Open it to activate your
        account, then sign in.
      </p>
      <div className="flex items-center gap-4">
        <ResendVerificationButton email={email} />
        <Link to="/sign-in" className="text-sm font-bold text-foreground underline decoration-warning decoration-2 underline-offset-4">
          Back to sign in
        </Link>
      </div>
    </div>
  )
}
