import { TryOnButton } from '../try-on-button'
import { UserTag } from '../user-tag'
import { defineUi } from './define-ui'

/** A címke megjelenése: user-tag.tsx (a CSS: tag.css). */
export const tagUi = defineUi({
  Preview: ({ item, name }) => (
    <div className="flex flex-col items-center gap-1.5">
      <span className="cl-display max-w-[11rem] truncate text-sm uppercase">{name}</span>
      <UserTag item={item} />
    </div>
  ),
  thumbWidth: 170,
  tryOn: true,
  Action: (p) => <TryOnButton {...p} />,
})
