// features/auth/components/check-email-notice.tsx
import { MailCheck } from 'lucide-react'

export function CheckEmailNotice({ email }: { email: string }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <MailCheck className="h-10 w-10 text-primary" />
      <p className="text-sm text-muted-foreground">
        We sent a confirmation link to{' '}
        <span className="font-medium text-foreground">{email}</span>. Open it to activate your
        account.
      </p>
    </div>
  )
}