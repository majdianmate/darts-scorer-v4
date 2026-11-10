import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

/** A fő gomb osztályai (linken is használható): turquoise, vastag kerettel, lenyomódik. */
export const primaryButtonClasses =
  'brut brut-press inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 font-extrabold text-primary-foreground'
/** Régi név, hogy a meglévő importok működjenek. */
export const brandButtonClasses = primaryButtonClasses

type SubmitButtonProps = Omit<ComponentProps<'button'>, 'type'> & { pending?: boolean }

export function SubmitButton({ pending, disabled, className, children, ...props }: SubmitButtonProps) {
  return (
    <button type="submit" disabled={pending || disabled} className={cn(primaryButtonClasses, 'w-full', className)} {...props}>
      {pending ? 'Please wait…' : children}
    </button>
  )
}
