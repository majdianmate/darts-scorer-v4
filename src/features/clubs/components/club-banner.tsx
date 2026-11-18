import { cn } from '#/lib/utils'
import { onColor } from '../lib/colors'

interface Props { color: string; banner?: string | null; name?: string; className?: string }

/** Banner: feltöltött kép halftone-réteggel, vagy a klubszínből generált csíkos minta. */
export function ClubBanner({ color, banner, name, className }: Props) {
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: color, color: onColor(color) }}>
      {banner ? (
        <>
          <img src={banner} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="cl-halftone absolute inset-0 opacity-40 mix-blend-multiply" />
        </>
      ) : (
        <>
          <div className="cl-stripes absolute inset-0" />
          <span className="cl-display absolute -bottom-3 -right-1 select-none text-[7rem] leading-none opacity-20" aria-hidden>
            {(name?.trim()[0] ?? '?').toUpperCase()}
          </span>
        </>
      )}
    </div>
  )
}
