import { useState } from 'react'
import { Check, Eye, EyeOff, KeyRound } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useCurrentUser } from '../../../../hooks/use-current-user'
import { useUpdatePassword } from '../../hooks/use-update-password'
import { newPasswordSchema } from '../../../../lib/auth.schemas'
import { FormAlert } from '../form-alert'
import { Field, Panel, Stamp, btn, inputClass, smallLabel } from './layout'

const BAR_COLORS = ['bg-destructive', 'bg-warning', 'bg-primary', 'bg-[var(--dark-cyan)]']
const LEVELS = ['—', 'Weak', 'Okay', 'Good', 'Strong']

const rules = (p: string, repeat: string) => [
  { label: '8+ characters', ok: p.length >= 8 },
  { label: 'Upper & lower case', ok: /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: 'A number', ok: /\d/.test(p) },
  { label: 'A symbol', ok: /[^A-Za-z0-9]/.test(p) },
  { label: 'Both fields match', ok: p.length > 0 && p === repeat },
]

export function PasswordSection() {
  const { authUser } = useCurrentUser()
  const providers = ((authUser?.app_metadata?.providers as string[] | undefined) ?? []) as string[]
  const googleOnly = providers.length > 0 && !providers.includes('email')

  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<{ password?: string; confirmPassword?: string }>({})
  const [done, setDone] = useState(false)
  const update = useUpdatePassword()

  if (googleOnly) {
    return (
      <Panel className="flex items-start gap-4 p-5">
        <KeyRound className="mt-0.5 size-6 shrink-0" strokeWidth={2.5} />
        <div>
          <p className="st-display text-lg">You sign in with Google</p>
          <p className="mt-1 text-sm text-muted-foreground">There is no password to change. Manage it in your Google account.</p>
        </div>
      </Panel>
    )
  }

  const list = rules(password, repeat)
  const strength = list.slice(0, 4).filter((r) => r.ok).length // 0–4

  const submit = () => {
    setDone(false)
    const parsed = newPasswordSchema.safeParse({ password, confirmPassword: repeat })
    if (!parsed.success) {
      const next: typeof error = {}
      for (const i of parsed.error.issues) { const k = i.path[0] as 'password' | 'confirmPassword'; next[k] ??= i.message }
      setError(next)
      return
    }
    setError({})
    update.mutate(parsed.data, { onSuccess: () => { setPassword(''); setRepeat(''); setDone(true) } })
  }

  return (
    <Panel className="p-5 md:p-6">
      <form className="space-y-6" noValidate onSubmit={(e) => { e.preventDefault(); submit() }}>
        {update.error && <FormAlert message={update.error.message} />}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="New password" error={error.password}>
            <span className="flex">
              <input type={show ? 'text' : 'password'} autoComplete="new-password" value={password} className={cn(inputClass(!!error.password), 'flex-1')} onChange={(e) => { setPassword(e.target.value); setError((x) => ({ ...x, password: undefined })); setDone(false) }} />
              <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow((s) => !s)} className="st-focus grid w-12 shrink-0 place-items-center border-[3px] border-l-0 border-[var(--st-ink)] bg-muted">
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </Field>
          <Field label="Repeat password" error={error.confirmPassword}>
            <input type={show ? 'text' : 'password'} autoComplete="new-password" value={repeat} className={inputClass(!!error.confirmPassword)} onChange={(e) => { setRepeat(e.target.value); setError((x) => ({ ...x, confirmPassword: undefined })); setDone(false) }} />
          </Field>
        </div>

        <div className="space-y-2" aria-live="polite">
          <div className="flex items-center justify-between"><span className={smallLabel}>Strength</span><span className="st-label text-[10px]">{LEVELS[strength]}</span></div>
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cn('h-3 border-2 border-[var(--st-ink)] transition-colors duration-300', i < strength ? BAR_COLORS[strength - 1] : 'bg-muted')} />
            ))}
          </div>
        </div>

        <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {list.map((r) => (
            <li key={r.label} className="flex items-center gap-2.5 text-xs">
              <span className={cn('grid size-4 place-items-center border-2 border-[var(--st-ink)] transition-colors', r.ok ? 'bg-primary' : 'bg-background')}>
                {r.ok && <Check className="st-pop size-3 text-primary-foreground" strokeWidth={4} />}
              </span>
              <span className={cn('st-mono', r.ok ? 'text-foreground' : 'text-muted-foreground')}>{r.label}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-4 border-t-[3px] border-dashed border-[var(--st-ink)] pt-5">
          <button type="submit" className={btn('primary')} disabled={update.isPending}><KeyRound className="size-4" strokeWidth={3} /> {update.isPending ? 'Please wait…' : 'Change password'}</button>
          {done && <Stamp tone="deep">✓ Password changed</Stamp>}
        </div>
      </form>
    </Panel>
  )
}
