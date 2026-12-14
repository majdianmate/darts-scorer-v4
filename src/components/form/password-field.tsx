import { Eye, EyeOff } from 'lucide-react'
import { useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '#/lib/utils'
import { Field } from './field'

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  error?: string
  hint?: ReactNode
  aside?: ReactNode
}

/** Jelszómező megmutatás/elrejtés (szem) gombbal. */
export function PasswordField({ label, error, hint, aside, className, ...input }: PasswordFieldProps) {
  const [shown, setShown] = useState(false)
  return (
    <Field label={label} error={error} hint={hint} aside={aside}>
      {(control) => (
        <>
          <input {...control} {...input} type={shown ? 'text' : 'password'} data-pad="r" className={cn('au-input', className)} />
          <button type="button" className="au-addon" aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown} onClick={() => setShown((s) => !s)}>
            {shown ? <EyeOff className="size-4" strokeWidth={2.5} /> : <Eye className="size-4" strokeWidth={2.5} />}
          </button>
        </>
      )}
    </Field>
  )
}