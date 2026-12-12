import { z } from 'zod'

/** A meccs sémáinak közös mezői: egyszer definiálva. */
export const id = z.string().uuid()

/** Csapat neve: 1–30 karakter. */
export const teamName = z.string().trim().min(1).max(30)

export const color = z.string().regex(/^#[0-9A-Fa-f]{6}$/)

/** null = nincs ikon. */
export const icon = z.string().trim().max(60).nullable()