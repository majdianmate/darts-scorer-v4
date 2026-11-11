import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { AlertTriangle, Check, Eye, EyeOff, X } from 'lucide-react'
import { cn } from '#/lib/utils'

/** Hibamatrica a mező alatt. */
export function AuError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="au-err">
      <AlertTriangle className="size-3.5" strokeWidth={3} aria-hidden />
      {children}
    </p>
  )
}

/** Általános hibasáv az űrlap tetején. */
export function AuAlert({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <div role="alert" className="au-alert">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" strokeWidth={3} aria-hidden />
      <div className="space-y-2">
        <p>{message}</p>
        {children}
      </div>
    </div>
  )
}

interface AuFieldProps extends Omit<ComponentProps<'input'>, 'name'> {
  name: string
  label: string
  error?: string
  /** A címke melletti jobb oldali elem (pl. "Forgot password?") */
  aside?: ReactNode
  /** A mező alatti segédszöveg (hiba esetén a hiba jelenik meg) */
  hint?: ReactNode
  /** Az input jobb szélén lévő, nem interaktív elem (pl. "@" vagy állapotjelző) */
  suffix?: ReactNode
}

/** Címke + vastag keretes mező + hibamatrica. type="password" esetén szem-gomb is van. */
export function AuField({ name, label, error, aside, hint, suffix, type, className, ...props }: AuFieldProps) {
  const [shown, setShown] = useState(false)
  const uid = useId()
  const id = `${name}-${uid}`
  const isPassword = type === 'password'
  return (
    <div className="au-field">
      <div className="au-field-head">
        <label htmlFor={id} className="au-label au-field-label">{label}</label>
        {aside}
      </div>
      <div className="au-input-wrap">
        <input
          id={id}
          name={name}
          type={isPassword && shown ? 'text' : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-e` : undefined}
          data-pad={isPassword || suffix ? 'r' : undefined}
          className={cn('au-input', className)}
          {...props}
        />
        {isPassword && (
          <button type="button" className="au-addon" aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown} onClick={() => setShown((s) => !s)}>
            {shown ? <EyeOff className="size-4" strokeWidth={2.5} /> : <Eye className="size-4" strokeWidth={2.5} />}
          </button>
        )}
        {suffix}
      </div>
      {error ? <AuError id={`${id}-e`}>{error}</AuError> : hint ? <p className="au-hint">{hint}</p> : null}
    </div>
  )
}

type AuButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary'
  pending?: boolean
  size?: 'sm' | 'md' | 'lg'
  auto?: boolean
}

export function AuButton({ variant = 'primary', pending, size = 'md', auto, disabled, className, children, type = 'button', ...props }: AuButtonProps) {
  return (
    <button type={type} data-v={variant} data-size={size === 'md' ? undefined : size} data-auto={auto ? '' : undefined} disabled={pending || disabled} className={cn('au-btn', className)} {...props}>
      {pending && <span className="au-spinner" aria-hidden />}
      {children}
    </button>
  )
}

/** Link, ami a gombokkal azonos kinézetű (pl. "Continue"). */
export const auButtonClass = 'au-btn'

export function AuCheckbox({ checked, onChange, error, children }: { checked: boolean; onChange: (v: boolean) => void; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className="au-check">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-invalid={!!error} />
        <span className="au-check-box">{checked && <Check className="size-4" strokeWidth={4} aria-hidden />}</span>
        <span>{children}</span>
      </label>
      {error && <div className="-mt-2 mb-4"><AuError>{error}</AuError></div>}
    </div>
  )
}

export function OrSeparator() {
  return (
    <div role="separator" className="au-or">
      <span className="au-label">or</span>
    </div>
  )
}

/** Jelszó-erősség: 5 szegmens + szabály-lista. */
export function scorePassword(pw: string) {
  const rules = [
    { label: '8+ characters', ok: pw.length >= 8 },
    { label: 'A number', ok: /\d/.test(pw) },
    { label: 'Upper & lower case', ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
  ]
  let score = rules.filter((r) => r.ok).length
  if (pw.length >= 12) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1
  if (!pw) score = 0
  return { rules, score }
}

const LEVELS = ['', 'Weak', 'Weak', 'Okay', 'Strong', 'Bullseye']

export function PasswordStrength({ value }: { value: string }) {
  const { rules, score } = scorePassword(value)
  return (
    <div aria-live="polite">
      <div className="au-meter">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="au-meter-seg" data-on={i <= score ? (score <= 2 ? 'low' : 'high') : undefined} />
        ))}
        <span className="au-label au-meter-text">{score ? LEVELS[score] : '—'}</span>
      </div>
      <ul className="au-checks">
        {rules.map((r) => (
          <li key={r.label} data-ok={r.ok}>
            <i>{r.ok ? <Check className="size-2.5" strokeWidth={5} aria-hidden /> : <X className="size-2.5 opacity-50" strokeWidth={4} aria-hidden />}</i>
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
