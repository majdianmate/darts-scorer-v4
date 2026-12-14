import { Link } from '@tanstack/react-router'
import { RotateCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '#/components/button'
import { FormError } from '#/components/form/field'
import { requestPasswordReset, resendVerification } from '../../auth.api'
import { AuthError } from '../errors/auth-error'
import { usePoster } from '../lib/poster-store'
import { AuthCard } from './auth-card'

const COOLDOWN = 30 // ennyi másodpercig nem lehet újra kérni a levelet

function Envelope() {
  return (
    <svg viewBox="0 0 160 110" width="150" aria-hidden>
      <rect x="14" y="30" width="112" height="70" fill="var(--smoke)" stroke="var(--jet)" strokeWidth="4" />
      <path d="M14 30 L70 72 L126 30 Z" fill="var(--orange)" stroke="var(--jet)" strokeWidth="4" strokeLinejoin="round" />
      <rect x="94" y="78" width="22" height="14" fill="var(--turquoise)" stroke="var(--jet)" strokeWidth="3" />
      <g transform="translate(112 26) rotate(40)">
        <path d="M0 0 L-3 -12 L3 -12 Z" fill="var(--jet)" />
        <rect x="-4" y="-40" width="8" height="28" rx="2" fill="var(--turquoise)" stroke="var(--jet)" strokeWidth="3" />
        <path d="M0 -38 L-13 -62 L0 -56 L13 -62 Z" fill="var(--orange)" stroke="var(--jet)" strokeWidth="3" />
      </g>
    </svg>
  )
}

interface CheckEmailPanelProps {
  variant: 'verify' | 'reset'
  email: string
  onChangeEmail: () => void
}

/** "Nézd meg a postaládád" állapot: regisztráció és jelszó-visszaállítás után is ez jelenik meg, újraküldéssel. */
export function CheckEmailPanel({ variant, email, onChangeEmail }: CheckEmailPanelProps) {
  usePoster({ word: '@', headline: 'In\ncoming.', stickers: [{ text: 'Check spam too', tone: 'smoke', pos: 'tl' }] })

  const [left, setLeft] = useState(COOLDOWN)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (left <= 0) return
    const id = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(id)
  }, [left])

  const resend = async () => {
    setPending(true)
    setError(null)
    try {
      if (variant === 'verify') await resendVerification(email)
      else await requestPasswordReset({ email })
      setSent(true)
      setLeft(COOLDOWN)
    } catch (e) {
      setError(AuthError.from(e).message)
    } finally {
      setPending(false)
    }
  }

  const waiting = left > 0
  const mm = `0:${String(left).padStart(2, '0')}`

  return (
    <AuthCard
      inside
      art={
        <div className="au-mail-art">
          <Envelope />
        </div>
      }
      tag={variant === 'verify' ? 'Verify your email' : 'Reset link sent'}
      title="Check your inbox."
      description={variant === 'verify' ? 'Tap the link we sent to lock in your account.' : 'If an account exists, a reset link is on its way.'}
      footer={
        <>
          <span className="au-mono">Done? </span>
          <Link to="/sign-in" className="au-link">
            Back to sign in
          </Link>
        </>
      }
    >
      <div className="mb-5">
        <span className="au-chip">{email}</span>
      </div>
      <FormError message={error} />
      {sent && waiting && <p className="au-label mb-3">New email sent</p>}
      <Button disabled={waiting} loading={pending} onClick={() => void resend()}>
        {!pending && <RotateCw className="size-4" strokeWidth={3} aria-hidden />}
        {waiting ? `Resend in ${mm}` : 'Resend email'}
      </Button>
      <div className="mt-5">
        <button type="button" className="au-link" onClick={onChangeEmail}>
          Use a different email
        </button>
      </div>
    </AuthCard>
  )
}