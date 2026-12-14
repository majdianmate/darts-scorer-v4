/**
 * A megnyitott ablakok (Overlay) közös nyilvántartása.
 *  - Az Esc csak a LEGFELSŐ ablakot zárja (pl. egy ablak az ablak fölött).
 *  - A lap görgetése addig van letiltva, amíg bármelyik ablak nyitva van.
 */
let nextId = 1
const stack: number[] = []
let previousOverflow: string | null = null

interface BodyLike {
  style: { overflow: string }
}

/** Egy új ablak nyílik: ő lesz a legfelső. Visszaadja az azonosítóját. */
export function pushOverlay(): number {
  const id = nextId++
  stack.push(id)
  return id
}

/** Az ablak bezárult. */
export function removeOverlay(id: number) {
  const i = stack.indexOf(id)
  if (i !== -1) stack.splice(i, 1)
}

/** Ez-e a legfelső ablak? */
export const isTopOverlay = (id: number) => stack[stack.length - 1] === id

/** Hány ablak van nyitva. */
export const openOverlayCount = () => stack.length

/** Letiltja a lap görgetését (csak az első ablak teszi meg, a többi csak számolódik). */
export function lockScroll(body: BodyLike) {
  if (stack.length === 1 && previousOverflow === null) {
    previousOverflow = body.style.overflow
    body.style.overflow = 'hidden'
  }
}

/** Visszaadja a görgetést, ha már egy ablak sincs nyitva. */
export function unlockScroll(body: BodyLike) {
  if (stack.length === 0 && previousOverflow !== null) {
    body.style.overflow = previousOverflow
    previousOverflow = null
  }
}