/** Egy regiszter-bejegyzés: egyedi `id`, és opcionális `order` (kisebb = előrébb; alapból 100). */
export interface RegistryEntry {
    id: string
    order?: number
  }
  
  export interface Registry<T extends RegistryEntry> {
    /** Az összes bejegyzés, sorrendben. */
    readonly all: readonly T[]
    get(id: string): T | undefined
    has(id: string): boolean
  }
  
  const DEFAULT_ORDER = 100
  
  /**
   * REGISZTER: egy mappa fájljaiból (egy fájl = egy bejegyzés) rendezett, ellenőrzött lista.
   *
   *   export const PASSES = createRegistry('pass', import.meta.glob('./passes/*.ts', { eager: true }))
   *
   * Minden fájl a `default` exportjában adja a bejegyzést. Új bejegyzés = új fájl a mappában, sehová máshová nem kell nyúlni.
   * Ha két bejegyzésnek ugyanaz az `id`-ja, az app indításkor hibát dob (megnevezi a két fájlt).
   */
  export function createRegistry<T extends RegistryEntry>(
    name: string,
    modules: Record<string, { default: T }>,
  ): Registry<T> {
    const byId = new Map<string, T>()
    const source = new Map<string, string>()
  
    for (const [path, mod] of Object.entries(modules)) {
      const entry = mod.default
      if (!entry || typeof entry.id !== 'string' || entry.id === '') {
        throw new Error(`Invalid ${name} in ${path}: the default export needs an "id".`)
      }
      if (byId.has(entry.id)) {
        throw new Error(`Duplicate ${name} id "${entry.id}" in ${path} and ${source.get(entry.id)}.`)
      }
      byId.set(entry.id, entry)
      source.set(entry.id, path)
    }
  
    const all = [...byId.values()].sort(
      (a, b) => (a.order ?? DEFAULT_ORDER) - (b.order ?? DEFAULT_ORDER) || a.id.localeCompare(b.id),
    )
  
    return { all, get: (id) => byId.get(id), has: (id) => byId.has(id) }
  }