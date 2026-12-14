import { defineConfig } from 'vitest/config'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import netlify from '@netlify/vite-plugin-tanstack-start'

export default defineConfig(({ command, mode }) => ({
  resolve: { tsconfigPaths: true },
  // Tesztben (vitest) nincs szükség az app pluginjaira, csak az útvonal-aliasokra (`#/…`)
  plugins:
    mode === 'test'
      ? []
      : [
          devtools(),
          tailwindcss(),
          tanstackStart(),
          viteReact(),
          // Csak buildnél: dev módban a Netlify Edge Functions (Deno) nélkül nem indul.
          ...(command === 'build' ? [netlify()] : []),
        ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}))