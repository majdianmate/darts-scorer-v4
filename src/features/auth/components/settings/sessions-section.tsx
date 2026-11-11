import { useState } from 'react'
import { LogOut, Monitor } from 'lucide-react'
import { toast } from 'sonner'
import { useSignOutOthers } from '../../hooks/use-sign-out-others'
import { FormAlert } from '../form-alert'
import { Panel, btn, smallLabel } from './layout'

function thisDevice() {
  const ua = navigator.userAgent
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser'
  const os = /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Linux/.test(ua) ? 'Linux' : 'this device'
  return `${browser} on ${os}`
}

export function SessionsSection() {
  const out = useSignOutOthers()
  const [asking, setAsking] = useState(false)

  return (
    <Panel className="grid gap-6 p-5 md:grid-cols-2 md:p-6">
      <div className="flex items-center gap-4 border-[3px] border-[var(--st-ink)] bg-muted/60 p-4">
        <span className="grid size-12 shrink-0 place-items-center border-[3px] border-[var(--st-ink)] bg-background"><Monitor className="size-5" strokeWidth={2.5} /></span>
        <div className="min-w-0">
          <p className="st-label text-[10px] text-[var(--dark-cyan)] dark:text-primary">This device</p>
          <p className="st-display truncate text-lg">{thisDevice()}</p>
          <p className="st-mono text-[11px] text-muted-foreground">active now</p>
        </div>
      </div>
      <div className="space-y-3">
        <p className="st-display text-xl">Sign out everywhere</p>
        <p className="text-sm text-muted-foreground">Signs out every other phone, tablet and browser. You stay signed in here.</p>
        {out.error && <FormAlert message={out.error.message} />}
        {asking ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className={smallLabel}>Sure?</span>
            <button type="button" className={btn('danger', 'sm')} disabled={out.isPending}
              onClick={() => out.mutate(undefined, { onSuccess: () => { setAsking(false); toast.success('Signed out of all other devices') } })}>
              {out.isPending ? 'Working…' : 'Yes, sign out'}
            </button>
            <button type="button" className={btn('plain', 'sm')} onClick={() => setAsking(false)}>No</button>
          </div>
        ) : (
          <button type="button" className={btn('dark')} onClick={() => setAsking(true)}><LogOut className="size-4" strokeWidth={3} /> Sign out everywhere</button>
        )}
      </div>
    </Panel>
  )
}
