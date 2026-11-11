import { Link } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import { APP_NAME } from '../../lib/brand'
import { Bullseye } from './bullseye'

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn(
        'inline-flex items-center gap-2.5 rounded-full text-base font-semibold tracking-tight',
        'outline-none focus-visible:ring-2 focus-visible:ring-tint focus-visible:ring-offset-2',
        className,
      )}
    >
      <span className="glass-pill grid h-9 w-9 place-items-center rounded-xl">
        <Bullseye className="h-5 w-5" />
      </span>
      {APP_NAME}
    </Link>
  )
}
