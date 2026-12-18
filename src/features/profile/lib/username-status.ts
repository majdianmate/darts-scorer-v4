import { USERNAME_REGEX } from './schemas'

export type UsernameStatus = 'idle' | 'invalid' | 'checking' | 'available' | 'taken' | 'error'

interface StatusInput {
  /** Amit a felhasználó éppen beírt (kisbetűsítve, szóközök nélkül). */
  value: string
  /** A felhasználó jelenlegi neve: azt mindig szabadnak tekintjük (a sajátja). */
  current?: string
  /** A késleltetett érték: erre indult (vagy indulhat) az ellenőrzés. */
  debounced: string
  /** Fut az ellenőrzés. */
  pending: boolean
  failed: boolean
  /** Az ellenőrzés eredménye: szabad-e. */
  free?: boolean
}

/** A felhasználónév-mező állapota. Tiszta függvény, a hook csak az adatokat adja hozzá. */
export function usernameStatus({ value, current, debounced, pending, failed, free }: StatusInput): UsernameStatus {
  if (!value) return 'idle'
  if (!USERNAME_REGEX.test(value)) return 'invalid'
  if (value === current) return 'available'
  if (debounced !== value || pending) return 'checking'
  if (failed) return 'error' // a végső ellenőrzést a mentés úgyis elvégzi
  return free ? 'available' : 'taken'
}