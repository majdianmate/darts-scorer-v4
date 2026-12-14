import { useState } from 'react'
import { Button } from '#/components/button'
import { FormError } from '#/components/form/field'
import { AuthError } from '../errors/auth-error'
import { signInWithGoogle } from '#/features/auth.api'

function GoogleMark() {
  return (
    <span className="grid size-6 place-items-center border-2 border-[var(--jet)] text-[11px] font-black leading-none" aria-hidden>
      G
    </span>
  )
}

/** "Continue with Google": belépés és regisztráció is ez. A böngésző a Google-höz navigál. */
export function GoogleButton({ label = 'Continue with Google', redirectTo }: { label?: string; redirectTo?: string }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const click = async () => {
    setPending(true)
    setError(null)
    try {
      await signInWithGoogle(redirectTo)
      // siker esetén a böngésző elnavigál, a jelző addig forog
    } catch (e) {
      setError(AuthError.from(e).message)
      setPending(false)
    }
  }

  return (
    <div>
      <FormError message={error} />
      <Button variant="secondary" loading={pending} onClick={() => void click()}>
        {!pending && <GoogleMark />}
        {label}
      </Button>
    </div>
  )
}