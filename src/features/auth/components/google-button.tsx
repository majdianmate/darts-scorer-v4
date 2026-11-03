import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useGoogleSignIn } from '../hooks/use-google-sign-in'
import { FormAlert } from './form-alert'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#4285F4" d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h5.9a5.04 5.04 0 0 1-2.19 3.31v2.75h3.54c2.07-1.91 3.25-4.72 3.25-8.3z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.54-2.75c-.98.66-2.24 1.06-3.74 1.06-2.87 0-5.3-1.94-6.17-4.55H2.17v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.83 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.17a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.17 7.06l3.66 2.84C6.7 7.32 9.13 5.38 12 5.38z" />
    </svg>
  )
}

interface GoogleButtonProps {
  label?: string
  redirectTo?: string
}

export function GoogleButton({ label = 'Continue with Google', redirectTo }: GoogleButtonProps) {
  const { mutate, isPending, error } = useGoogleSignIn()

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        className="glass-pill h-12 w-full gap-2.5 rounded-full font-medium"
        disabled={isPending}
        onClick={() => mutate(redirectTo)}
      >
        {isPending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
        {label}
      </Button>
      {error && <FormAlert message={error.message} />}
    </div>
  )
}
