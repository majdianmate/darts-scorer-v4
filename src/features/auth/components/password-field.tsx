// features/auth/components/password-field.tsx
import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { FormField } from './form-field'

interface PasswordFieldProps extends Omit<ComponentProps<'input'>, 'name' | 'type'> {
  name: string
  label: string
  error?: string
}

export function PasswordField({ name, label, error, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField name={name} label={label} error={error}>
      <div className="relative">
        <Input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          className="pr-10"
          {...props}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0 h-full"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>
    </FormField>
  )
}