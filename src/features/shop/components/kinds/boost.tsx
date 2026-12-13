import { Zap } from 'lucide-react'
import { defineUi } from './define-ui'

export const boostUi = defineUi({
  Preview: ({ item }) => (
    <span className="grid size-16 place-items-center rounded-full border-[3px] border-[#0B1220]" style={{ background: item.art.color }}>
      <Zap className="size-8 text-[#1F2937]" strokeWidth={2.5} fill="currentColor" />
    </span>
  ),
  thumbWidth: 64,
})