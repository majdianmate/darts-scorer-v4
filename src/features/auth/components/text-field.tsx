// features/auth/components/text-field.tsx
import type { ComponentProps } from 'react'
import { Input } from '#/components/ui/input'
import { FormField } from './form-field'

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'name'> {
  name: string
  label: string
  error?: string
}

export function TextField({ name, label, error, ...props }: TextFieldProps) {
  return (
    <FormField name={name} label={label} error={error}>
      <Input
        id={name}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
      />
    </FormField>
  )
}