import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import netlify from '@netlify/vite-plugin-tanstack-start'

export default defineConfig(({ command }) => ({
  server: { host: '127.0.0.1', port: 3000 },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    // Csak buildnél: dev módban a Netlify Edge Functions (Deno) nélkül nem indul.
    ...(command === 'build' ? [netlify()] : []),
  ],
}))