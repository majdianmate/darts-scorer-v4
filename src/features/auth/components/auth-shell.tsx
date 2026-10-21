import type { ReactNode } from 'react'
import { BrandLogo } from './brand/brand-logo'
import { BrandPanel } from './brand/brand-panel'

/** A belépő oldalak közös váza: bal oldalt a márka, jobb oldalt az űrlap. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <BrandPanel />
      <div className="flex min-h-screen flex-col bg-background px-6 py-8 sm:px-10">
        <BrandLogo className="w-fit lg:hidden" />
        <main className="flex flex-1 items-center justify-center py-10">{children}</main>
      </div>
    </div>
  )
}
