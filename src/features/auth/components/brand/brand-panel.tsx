import { APP_HEADLINE, APP_NAME, APP_SUBLINE } from '../../lib/brand'
import { BrandLogo } from './brand-logo'
import { DartboardArt } from './dartboard-art'

/** A belépő oldalak bal oldala (csak nagy képernyőn látszik). */
export function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-board-green bg-[radial-gradient(110%_80%_at_15%_0%,var(--board-green-2),var(--board-green)_55%,var(--board-ink))] text-board-cream lg:flex lg:flex-col lg:justify-between lg:p-12">
      <BrandLogo className="relative z-10 w-fit" />

      <div className="relative z-10 max-w-md">
        <h2 className="font-display text-6xl font-bold leading-[0.95] tracking-tight">
          {APP_HEADLINE[0]}
          <br />
          {APP_HEADLINE[1]}
        </h2>
        <p className="mt-5 max-w-sm text-lg text-board-cream/75">{APP_SUBLINE}</p>
      </div>

      <p className="relative z-10 text-sm text-board-cream/60">
        © {new Date().getFullYear()} {APP_NAME}
      </p>

      <DartboardArt
        withDart
        className="pointer-events-none absolute -bottom-[22%] -right-[22%] w-[88%] max-w-[760px]"
      />
    </aside>
  )
}
