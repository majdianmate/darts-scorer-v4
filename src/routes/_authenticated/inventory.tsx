import { createFileRoute } from '@tanstack/react-router'
import { InventoryPage } from '#/features/shop/pages/inventory-page'

export const Route = createFileRoute('/_authenticated/inventory')({ component: InventoryPage })