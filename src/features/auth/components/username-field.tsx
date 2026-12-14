import type { ComponentProps } from 'react'
import { AtSign, Check, Loader2, X } from 'lucide-react'
import type { UsernameStatus } from '../hooks/use-username-availability'
import { TextField } from './text-field'

type UsernameFieldProps = Omit<ComponentProps<typeof TextField>, 'icon' | 'trailing' | 'hint'> & {
  status: UsernameStatus
}

/** Username mező élő elérhetőség-jelzéssel. A státuszt a useUsernameAvailability adja. */
export function UsernameField({ status, error, ...props }: UsernameFieldProps) {
  const trailing =
    status === 'checking' ? (
      <Loader2 aria-hidden className="h-4 w-4 animate-spin text-muted-foreground" />
    ) : status === 'available' ? (
      <Check aria-hidden className="h-4 w-4 text-emerald-600" />
    ) : status === 'taken' ? (
      <X aria-hidden className="h-4 w-4 text-destructive" />
    ) : undefined

  const hint =
    status === 'checking' ? (
      'Checking…'
    ) : status === 'available' ? (
      <span className="text-emerald-600">Available</span>
    ) : status === 'taken' ? (
      <span className="text-destructive">This username is already taken</span>
    ) : (
      'Letters, numbers and underscores, 3–20 characters'
    )

  return (
    <TextField
      icon={AtSign}
      trailing={trailing}
      hint={hint}
      error={error}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      {...props}
    />
  )
}
