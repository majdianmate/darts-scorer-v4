import { Check, X } from 'lucide-react'
import '#/styles/au.css'
import { scorePassword, STRENGTH_LABEL } from '#/lib/password-strength'

/** Jelszó-erősség: 5 szegmenses mérő és a szabályok listája. */
export function PasswordStrength({ value }: { value: string }) {
  const { rules, score } = scorePassword(value)
  return (
    <div aria-live="polite">
      <div className="au-meter">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="au-meter-seg" data-on={i <= score ? (score <= 2 ? 'low' : 'high') : undefined} />
        ))}
        <span className="au-label au-meter-text">{score ? STRENGTH_LABEL[score] : '—'}</span>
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