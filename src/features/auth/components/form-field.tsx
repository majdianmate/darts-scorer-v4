// features/auth/components/form-field.tsx
import type { ReactNode } from 'react'
import { Label } from '#/components/ui/label'

interface FormFieldProps {
  name: string
  label: string
  error?: string
  children: ReactNode
}

export function FormField({ name, label, error, children }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {error && (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}