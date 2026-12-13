import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import { useDisplayName } from '#/features/shop/hooks/use-display-name'
import { useInventory } from '#/features/shop/hooks/use-inventory'
import type { Equipped } from '#/features/shop/lib/types'

/** A saját kártya adatai (név, kép, felszerelés). A `tryOn` felülírja a viselt tételeket (felpróbálás), a mentett felszerelés nem változik. */
export function useMyCard(tryOn?: Equipped) {
  const { profile } = useCurrentUser()
  const name = useDisplayName()
  const { data: inv } = useInventory()
  return { name, image: profile?.image ?? null, equipped: { ...(inv?.equipped ?? {}), ...(tryOn ?? {}) } as Equipped }
}