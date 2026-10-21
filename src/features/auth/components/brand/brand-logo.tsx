import { Link } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import { APP_NAME } from '../../lib/brand'
import { Bullseye } from './bullseye'

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn(
        'inline-flex items-center gap-2.5 rounded-md font-display text-lg font-bold tracking-tight',
        'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
    >
      <Bullseye />
      {APP_NAME}
    </Link>
  )
}
