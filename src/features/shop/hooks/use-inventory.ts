import { useQuery } from '@tanstack/react-query'
import { ShopError } from '../errors/shop-error'
import { shopKeys } from '../lib/query-keys'
import { getInventory, type Inventory } from '../services/get-inventory.service'

/** A saját készlet: egyenleg, birtokolt és felvett tételek. A vásárlás / felvétel hookok frissítik. */
export const useInventory = () =>
  useQuery<Inventory, ShopError>({
    queryKey: shopKeys.inventory,
    queryFn: async () => {
      try {
        return await getInventory()
      } catch (e) {
        throw ShopError.from(e)
      }
    },
    staleTime: 30_000,
  })
