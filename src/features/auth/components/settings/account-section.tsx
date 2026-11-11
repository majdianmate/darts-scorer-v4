import { useEffect, useState } from 'react'
import { Check, Copy, MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useCurrentUser } from '../../hooks/use-current-user'
import { useResendVerification } from '../../hooks/use-resend-verification'
import type { UserType } from '../../types/user.types'
import { FormAlert } from '../form-alert'
import { Panel, Stamp, btn, smallLabel } from './layout'

const PROVIDER_LABEL: Record<string, string> = { email: 'Email + password', google: 'Google' }

export function AccountSection({ profile }: { profile: UserType }) {
  const { authUser } = useCurrentUser()
  const resend = useResendVerification()
  const [cooldown, setCooldown] = useState(0)
  const [copied, setCopied] = useState(false)
  const providers = ((authUser?.app_metadata?.providers as string[] | undefined) ?? [authUser?.app_metadata?.provider as string | undefined]).filter(Boolean) as string[]

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const copyId = async () => {
    try { await navigator.clipboard.writeText(profile.id); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { toast.error('Could not copy') }
  }

  return (
    <Panel>
      <div className="space-y-2 border-b-[3px] border-[var(--st-ink)] p-5">
        <p className={smallLabel}>Email</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="st-mono break-all text-base font-bold">{profile.email}</span>
          {profile.isVerified ? <Stamp tone="primary">✓ Verified</Stamp> : <Stamp tone="warn">! Unverified</Stamp>}
        </div>
        {!profile.isVerified && (
          <div className="space-y-3 pt-2">
            {resend.error && <FormAlert message={resend.error.message} />}
            <button type="button" className={btn('plain', 'sm')} disabled={resend.isPending || cooldown > 0}
              onClick={() => resend.mutate(profile.email, { onSuccess: () => { setCooldown(60); toast.success('Verification email sent') } })}>
              <MailCheck className="size-3.5" strokeWidth={3} /> {cooldown > 0 ? `Resend in ${cooldown}s` : resend.isPending ? 'Sending…' : 'Resend verification email'}
            </button>
          </div>
        )}
      </div>
      <div className="grid sm:grid-cols-3 sm:divide-x-[3px] divide-[var(--st-ink)] max-sm:divide-y-[3px]">
        <div className="space-y-2 p-5">
          <p className={smallLabel}>Sign-in method</p>
          <div className="flex flex-wrap gap-2">
            {(providers.length ? providers : ['email']).map((p) => (
              <span key={p} className="st-label border-2 border-[var(--st-ink)] bg-[var(--dark-cyan)] px-2 py-1 text-[10px] text-white">{PROVIDER_LABEL[p] ?? p}</span>
            ))}
          </div>
        </div>
        <div className="space-y-2 p-5">
          <p className={smallLabel}>Member since</p>
          <p className="st-display text-2xl">{profile.createdAt.toLocaleDateString('en', { month: 'short', year: 'numeric' })}</p>
        </div>
        <div className="min-w-0 space-y-2 p-5">
          <p className={smallLabel}>User ID</p>
          <div className="flex items-center gap-2">
            <span className="st-mono min-w-0 flex-1 truncate text-xs">{profile.id}</span>
            <button type="button" aria-label="Copy user ID" className={btn('plain', 'sm') + ' !px-2'} onClick={copyId}>
              {copied ? <Check className="size-4" strokeWidth={3} /> : <Copy className="size-4" strokeWidth={2.5} />}
            </button>
          </div>
          {copied && <Stamp tone="deep">Copied!</Stamp>}
        </div>
      </div>
    </Panel>
  )
}
