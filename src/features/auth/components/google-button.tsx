import { useGoogleSignIn } from '../hooks/use-google-sign-in'
import { AuAlert, AuButton } from './au-ui'

function GoogleMark() {
  return (
    <span className="grid size-6 place-items-center border-2 border-[var(--jet)] text-[11px] font-black leading-none" aria-hidden>
      G
    </span>
  )
}

export function GoogleButton({ label = 'Continue with Google', redirectTo }: { label?: string; redirectTo?: string }) {
  const { mutate, isPending, error } = useGoogleSignIn()
  return (
    <div>
      {error && <AuAlert message={error.message} />}
      <AuButton variant="secondary" pending={isPending} onClick={() => mutate(redirectTo)}>
        {!isPending && <GoogleMark />}
        {label}
      </AuButton>
    </div>
  )
}
