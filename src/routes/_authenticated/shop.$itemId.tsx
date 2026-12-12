import { createFileRoute } from '@tanstack/react-router'
import { ItemPage } from '#/features/shop/pages/item-page'

export const Route = createFileRoute('/_authenticated/shop/$itemId')({
  component: function ItemRoute() {
    const { itemId } = Route.useParams()
    return <ItemPage itemId={itemId} />
  },
})