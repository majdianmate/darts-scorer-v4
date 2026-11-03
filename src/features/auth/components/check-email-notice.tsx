import { Link } from '@tanstack/react-router'
import { MailCheck } from 'lucide-react'
import { ResendVerificationButton } from './resend-verification-button'

export function CheckEmailNotice({ email }: { email: string }) {
  return (
    <div className="space-y-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-tint text-white shadow-lg shadow-tint/30">
        <MailCheck aria-hidden className="h-6 w-6" />
      </div>
      <p className="text-muted-foreground">
        We sent a confirmation link to <span className="font-medium text-foreground">{email}</span>. Open it to
        activate your account, then sign in.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <ResendVerificationButton email={email} />
        <Link to="/sign-in" className="text-sm font-medium underline underline-offset-4">
          Back to sign in
        </Link>
      </div>
    </div>
  )
}
