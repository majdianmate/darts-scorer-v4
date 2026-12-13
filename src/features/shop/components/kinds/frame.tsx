import { initials } from '#/features/clubs/lib/colors'
import type { ShopItem } from '../../lib/types'
import { AvatarFrame } from '../avatar-frame'
import { TryOnButton } from '../try-on-button'
import { defineUi } from './define-ui'

/** Avatar monogrammal a kerettel (előnézetekhez). A keret CSS-e: frame.css (az AvatarFrame importálja). */
export function FrameBox({ item, name = 'AN', size = 64 }: { item?: ShopItem; name?: string; size?: number }) {
  return (
    <AvatarFrame frame={item} size={size}>
      <span className="font-black text-white/25" style={{ fontSize: size * 0.32 }}>{initials(name)}</span>
    </AvatarFrame>
  )
}

export const frameUi = defineUi({
  Preview: ({ item, name }) => <FrameBox item={item} name={name} size={72} />,
  thumbWidth: 72,
  tryOn: true,
  Action: (p) => <TryOnButton {...p} />,
})
