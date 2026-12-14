/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import { HeadContent, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { Toaster } from '#/components/ui/sonner'
import { useAuthListener } from '#/features/auth/hooks/use-auth-listener'
import { ErrorPage } from '#/components/error-page'
import { NotFound } from '#/components/not-found'
import { PALETTE_BOOT_SCRIPT } from '#/features/shop/lib/themes'
import { ThemeProvider } from '#/providers/theme-provider'
import appCss from '#/styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Darts Scorer' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ({ error }) => (
    <RootDocument>
      <ErrorPage error={error} />
    </RootDocument>
  ),
})

function RootComponent() {
  useAuthListener()
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className='dark' suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PALETTE_BOOT_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <Toaster richColors />
        <Scripts />
      </body>
    </html>
  )
}
