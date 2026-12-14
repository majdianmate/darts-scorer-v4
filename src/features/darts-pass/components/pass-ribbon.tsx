import { Infinity as InfinityIcon } from 'lucide-react'
import { cn } from '#/lib/utils'
import { ribbonText, type Availability } from '../lib/availability'

/**
 * Átlós szalag a kártya jobb felső sarkán: meddig szerezhető a pass. Határidő nélkül arany "∞ Endless",
 * határidővel a hátralévő napok és a dátum (egy héten belül sürgős színnel és lüktetéssel). A kártya `overflow-hidden`-je vágja le a sarkot.
 */
export function PassRibbon({ availability }: { availability: Availability }) {
  const t = ribbonText(availability)
  const endless = availability.kind === 'endless'
  return (
    <div className="pl-ribbon" aria-label={`${t.title}. ${t.sub}`}>
      <span className={cn('pl-ribbon-band', endless ? 'pl-ribbon-endless' : t.urgent ? 'pl-ribbon-urgent' : 'pl-ribbon-ends')}>
        <b className="flex items-center justify-center gap-1">
          {endless && <InfinityIcon className="size-4" strokeWidth={3.5} />}
          {t.title}
        </b>
        <small>{t.sub}</small>
      </span>
    </div>
  )
}