import type { ComponentProps } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

/** A márkaszínű gomb osztályai (linkeken is használható: cn(buttonVariants(), brandButtonClasses)). */
export const brandButtonClasses = cn(
  'h-11 gap-2 bg-board-green font-semibold text-board-cream hover:bg-board-green-2',
  'dark:bg-board-brass dark:text-board-ink dark:hover:bg-board-brass/90',
)

type SubmitButtonProps = Omit<ComponentProps<typeof Button>, 'type'> & { pending?: boolean }

/** Az auth űrlapok fő gombja (márkaszínű, betöltés-jelzéssel). */
export function SubmitButton({ pending, disabled, className, children, ...props }: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={pending || disabled}
      className={cn(brandButtonClasses, 'w-full', className)}
      {...props}
    >
      {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
      {children}
    </Button>
  )
}
