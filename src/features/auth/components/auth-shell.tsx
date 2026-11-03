import type { ReactNode } from 'react'
import { APP_NAME } from '../lib/brand'
import { BrandLogo } from './brand/brand-logo'

/** A belépő oldalak közös váza: középen egy üvegkártya a színes háttér előtt. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center px-4 py-8">
      <BrandLogo />
      <main className="flex w-full flex-1 items-center justify-center py-8">{children}</main>
      <p className="text-xs text-muted-foreground">
        © {new Date().getFullYear()} {APP_NAME}
      </p>
    </div>
  )
}
