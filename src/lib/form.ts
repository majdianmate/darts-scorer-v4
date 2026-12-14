import type { z } from 'zod'

/** Az űrlap mezőinek hibái: mezőnév → az első hibaüzenet. Egymásba ágyazott mezőnél pontos az út ("a.b"). */
export type FieldErrors = Record<string, string>

export type Validation<T> = { ok: true; data: T } | { ok: false; errors: FieldErrors }

/** Az űrlap értékeit a sémával ellenőrzi. Siker esetén a megtisztított adatot adja (pl. levágott szóközök, kisbetűs e-mail). */
export function validateForm<S extends z.ZodType>(schema: S, values: unknown): Validation<z.output<S>> {
  const result = schema.safeParse(values)
  if (result.success) return { ok: true, data: result.data }
  const errors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path.join('.')
    errors[key] ??= issue.message
  }
  return { ok: false, errors }
}

/**
 * Egy elbukott beküldés hibájából: melyik mezőhöz tartozik (ha van), és mi az üzenet.
 * Duck-typing: bármilyen hibát elfogad, aminek van `field` tulajdonsága (pl. AuthError), így a hook nem függ egy feature-től sem.
 */
export function splitSubmitError(error: unknown): { field?: string; message: string } {
  const message = error instanceof Error ? error.message : 'Something went wrong.'
  const field = typeof error === 'object' && error !== null && 'field' in error && typeof error.field === 'string' ? error.field : undefined
  return { field, message }
}