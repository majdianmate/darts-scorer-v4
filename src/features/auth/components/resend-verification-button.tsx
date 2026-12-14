import { useState } from 'react'
import { Button } from '#/components/button'
import { resendVerification } from '../../auth.api'
import { AuthError } from '../errors/auth-error'

/** "Resend email" gomb a nem megerősített fiókhoz: elküldi újra a megerősítő levelet. */
export function ResendVerificationButton({ email }: { email: string }) {
  const [state, setState] = useState<{ status: 'idle' | 'pending' | 'sent' } | { status: 'error'; message: string }>({ status: 'idle' })

  if (state.status === 'sent') return <p className="au-mono text-xs font-bold">New email sent. Check your inbox.</p>

  const click = async () => {
    setState({ status: 'pending' })
    try {
      await resendVerification(email)
      setState({ status: 'sent' })
    } catch (e) {
      setState({ status: 'error', message: AuthError.from(e).message })
    }
  }

  return (
    <div className="space-y-1">
      <Button size="sm" auto variant="secondary" loading={state.status === 'pending'} onClick={() => void click()}>
        Resend email
      </Button>
      {state.status === 'error' && <p className="text-xs font-bold">{state.message}</p>}
    </div>
  )
}