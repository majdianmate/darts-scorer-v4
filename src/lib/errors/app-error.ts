import { defineErrors } from './define-errors'

/**
 * Az egész appban közös hibatípus: azokhoz a hibákhoz, amelyek nem egy feature-hez tartoznak
 * (pl. a belépés-ellenőrzés). Kódjai a közösek: UNAUTHENTICATED, FORBIDDEN, UNKNOWN.
 * Minden feature saját hibatípusa ismeri ezeket, ezért a böngészőben bármelyik `from()` helyesen olvassa.
 */
export const AppError = defineErrors('App', {})