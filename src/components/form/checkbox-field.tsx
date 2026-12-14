import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import '#/styles/au.css'
import { FieldError } from './field'

interface CheckboxFieldProps {
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
  children: ReactNode
}

/** Jelölőnégyzet felirattal (pl. a felhasználási feltételek elfogadása). */
export function CheckboxField({ checked, onChange, error, children }: CheckboxFieldProps) {
  return (
    <div>
      <label className="au-check">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-invalid={Boolean(error)} />
        <span className="au-check-box">{checked && <Check className="size-4" strokeWidth={4} aria-hidden />}</span>
        <span>{children}</span>
      </label>
      {error && (
        <div className="-mt-2 mb-4">
          <FieldError>{error}</FieldError>
        </div>
      )}
    </div>
  )
}