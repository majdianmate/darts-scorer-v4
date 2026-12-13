import { Shield } from 'lucide-react'
import { defineUi } from './define-ui'

export const shieldUi = defineUi({
  Preview: ({ item }) => (
    <span className="grid size-16 place-items-center rounded-full border-[3px] border-[#0B1220]" style={{ background: item.art.color }}>
      <Shield className="size-8 text-white" strokeWidth={2.5} />
    </span>
  ),
  thumbWidth: 64,
})
