import type { ComponentProps, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'
import { FormField } from './form-field'

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'name'> {
  name: string
  label: string
  error?: string
  hint?: ReactNode
  /** Ikon a mező bal oldalán */
  icon?: LucideIcon
  /** Elem a mező jobb szélén (pl. állapotjelző) */
  trailing?: ReactNode
  labelAction?: ReactNode
}

export function TextField({
  name,
  label,
  error,
  hint,
  icon: Icon,
  trailing,
  labelAction,
  className,
  ...props
}: TextFieldProps) {
  const describedBy = [error && `${name}-error`, !error && hint && `${name}-hint`].filter(Boolean).join(' ')

  return (
    <FormField name={name} label={label} error={error} hint={hint} labelAction={labelAction}>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
        )}
        <Input
          id={name}
          name={name}
          aria-invalid={!!error}
          aria-describedby={describedBy || undefined}
          className={cn('glass-input h-12', Icon && 'pl-10', trailing && 'pr-11', className)}
          {...props}
        />
        {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
    </FormField>
  )
}
