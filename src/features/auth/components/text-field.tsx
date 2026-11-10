import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'name'> {
  name: string
  label: string
  error?: string
}

/** Címke + mező + hibaüzenet. Jelszóhoz: type="password". */
export function TextField({ name, label, error, className, ...props }: TextFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm font-bold">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={cn(
          'brut-sm h-12 w-full rounded-xl bg-card px-4 font-medium outline-none transition-shadow',
          'placeholder:font-normal placeholder:text-muted-foreground/70',
          'focus:shadow-[4px_4px_0_var(--warning)]',
          'aria-invalid:border-destructive aria-invalid:shadow-[3px_3px_0_var(--destructive)]',
          className,
        )}
        {...props}
      />
      {error && (
        <p id={`${name}-error`} role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
