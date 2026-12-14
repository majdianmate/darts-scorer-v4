import type { ComponentProps, ComponentType, ReactNode } from 'react'
import { cn } from '#/lib/utils'

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'name'> {
  name: string
  label: string
  error?: string
  /** Segítő szöveg a mező alatt (hiba esetén a hiba jelenik meg helyette). */
  hint?: ReactNode
  /** Ikon a mező elején (pl. lucide ikon). */
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  /** Tartalom a mező végén (pl. "Available" jelzés). */
  trailing?: ReactNode
}

/** Címke + mező + hibaüzenet. Jelszóhoz: type="password". */
export function TextField({ name, label, error, hint, icon: Icon, trailing, className, ...props }: TextFieldProps) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        {Icon && <Icon aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />}
        <input
          id={name}
          name={name}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(
            'brut-sm h-12 w-full rounded-xl bg-card px-4 font-medium outline-none transition-shadow',
            'placeholder:font-normal placeholder:text-muted-foreground/70',
            'focus:shadow-[4px_4px_0_var(--warning)]',
            'aria-invalid:border-destructive aria-invalid:shadow-[3px_3px_0_var(--destructive)]',
            Icon && 'pl-10',
            trailing && 'pr-10',
            className,
          )}
          {...props}
        />
        {trailing && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold">{trailing}</span>}
      </div>
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  )
}