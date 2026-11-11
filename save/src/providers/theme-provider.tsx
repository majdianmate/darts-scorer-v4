import React from 'react'
import { ThemeProvider as NextThemeProvider } from 'next-themes'

interface ThemeProviderProps {
  children: React.ReactNode
}
const ThemeProvider = ({ children }: ThemeProviderProps) => {
  return (
    <NextThemeProvider>
      {children}
    </NextThemeProvider>
  )
}

export { ThemeProvider }