import { createFileRoute } from '@tanstack/react-router'
import { PredictionsPage } from '#/features/predictions/pages/predictions-page'

/** Admin-only: /predictions a `_admin` layout mögött (a guard ott van; a szerver is külön ellenőrzi). */
export const Route = createFileRoute('/_authenticated/_admin/predictions')({
  component: PredictionsPage,
})
