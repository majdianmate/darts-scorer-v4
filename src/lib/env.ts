import { z } from 'zod'

/** A böngészőben is látható beállítások (a `VITE_` előtag miatt kerülnek a kliensbe). */
export const clientSchema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1),
})

/** Csak a szerveren létező titkok. Ezt a böngészőben soha nem olvassuk. */
export const serverSchema = z.object({
  DATABASE_URL: z.string().min(1),
})

export type ClientEnv = z.infer<typeof clientSchema>
export type ServerEnv = z.infer<typeof serverSchema>

/** Ellenőrzi a beállításokat; hiba esetén megmondja, melyik hiányzik vagy hibás, és hol kell javítani. */
export function parseEnv<S extends z.ZodType>(schema: S, source: Record<string, unknown>): z.infer<S> {
  const result = schema.safeParse(source)
  if (result.success) return result.data
  const lines = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`)
  throw new Error(`Missing or invalid environment variables:\n${lines.join('\n')}\nCheck your .env file (see .env.example).`)
}

let client: ClientEnv | undefined
let server: ServerEnv | undefined

/** A kliens-beállítások (Supabase címe és nyilvános kulcsa). Első híváskor ellenőrzi, utána megjegyzi. */
export function getClientEnv(): ClientEnv {
  return (client ??= parseEnv(clientSchema, import.meta.env))
}

/** A szerver-beállítások (adatbázis). Csak szerver-oldali kódból hívd. */
export function getServerEnv(): ServerEnv {
  return (server ??= parseEnv(serverSchema, process.env))
}