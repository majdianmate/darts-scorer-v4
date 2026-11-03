import { useState, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { FormField } from './form-field'
import { PasswordStrength } from './password-strength'

interface PasswordFieldProps extends Omit<ComponentProps<'input'>, 'name' | 'type' | 'value'> {
  name: string
  label: string
  value: string
  error?: string
  hint?: ReactNode
  labelAction?: ReactNode
  /** Erősségjelző a mező alatt (regisztrációnál, jelszócserénél) */
  showStrength?: boolean
}

export function PasswordField({
  name,
  label,
  value,
  error,
  hint,
  labelAction,
  showStrength = false,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const describedBy = [error && `${name}-error`, !error && hint && `${name}-hint`].filter(Boolean).join(' ')

  return (
    <FormField name={name} label={label} error={error} hint={hint} labelAction={labelAction}>
      <div className="relative">
        <Lock
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id={name}
          name={name}
          value={value}
          type={visible ? 'text' : 'password'}
          aria-invalid={!!error}
          aria-describedby={describedBy || undefined}
          className="glass-input h-12 pl-10 pr-12"
          {...props}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1.5 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full text-muted-foreground"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>
      {showStrength && value.length > 0 && <PasswordStrength password={value} />}
    </FormField>
  )
}
