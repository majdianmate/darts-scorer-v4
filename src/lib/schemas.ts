import { z } from 'zod'

/**
 * KÖZÖS ZOD-SÉMÁK a szerver-függvények bemenetéhez. Új feature-ben ezeket használd, ne írj újra uuid-t, lapozót vagy szöveg-ellenőrzést.
 *
 *   .validator(z.object({ clubId: id, limit: limit() }))
 */

/** Egy azonosító (uuid). Lazán ellenőriz: bármilyen 8-4-4-4-12 hexa formátumot elfogad. */
export const id = z.guid()

/** Azonosítók listája, legfeljebb `max` elem. */
export const idList = (max = 200) => z.array(id).max(max)

/** Egész szám `min` és `max` között (mindkettő beleértve). */
export const int = (min: number, max: number) => z.number().int().min(min).max(max)

/** Lapozás / "mennyit kérek": egész szám 1 és `max` között. */
export const limit = (max = 200) => int(1, max)

/** Szöveg: a szélső szóközöket levágja, hossza `min` és `max` között. */
export const text = (min: number, max: number) => z.string().trim().min(min).max(max)