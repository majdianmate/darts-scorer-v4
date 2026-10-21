// features/auth/components/sign-out-button.tsx
import type { ComponentProps } from 'react'
import { Loader2, LogOut } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useSignOut } from '../hooks/use-sign-out'

type SignOutButtonProps = Omit<ComponentProps<typeof Button>, 'onClick' | 'disabled'> & {
  /** true: minden eszközön kilép */
  everywhere?: boolean
}

export function SignOutButton({
  everywhere = false,
  variant = 'ghost',
  children = 'Sign out',
  ...props
}: SignOutButtonProps) {
  const { mutate, isPending, error } = useSignOut()

  return (
    <>
      <Button
        variant={variant}
        disabled={isPending}
        onClick={() => mutate(everywhere ? 'global' : 'local')}
        {...props}
      >
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <LogOut className="mr-2 h-4 w-4" />
        )}
        {children}
      </Button>
      {error && <p className="mt-1 text-sm text-destructive">{error.message}</p>}
    </>
  )
}