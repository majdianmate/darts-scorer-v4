import type { ButtonHTMLAttributes } from 'react'
import '#/styles/au.css'
import { cn } from '#/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  /** Közben forgó jelző látszik, a gomb le van tiltva (dupla kattintás ellen). */
  loading?: boolean
  /** Alapból a gomb teljes szélességű; ezzel a tartalma szerinti szélességű. */
  auto?: boolean
}

/** AZ APP EGYETLEN GOMBJA (plakát-stílus). Minden gomb ezt használja, így egy helyen változtatható a kinézet. */
export function Button({ variant = 'primary', size = 'md', loading = false, auto = false, disabled, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      data-v={variant}
      data-size={size === 'md' ? undefined : size}
      data-auto={auto ? '' : undefined}
      disabled={loading || disabled}
      className={cn('au-btn', className)}
      {...rest}
    >
      {loading && <span className="au-spinner" aria-hidden />}
      {children}
    </button>
  )
}