import { motion } from 'motion/react'
import { rnd } from '#/components/fx/sparks'
import { WolframIcon } from './wolfram-icon'

/** Érme-eső: a szülő (relative) fölül hullanak az érmék, a darabszám a jóváírással nő. A `burst` változásakor újra indul (key). */
export function CoinRain({ count, burst }: { count: number; burst: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-2 z-10 h-0">
      {Array.from({ length: count }, (_, i) => {
        const size = 18 + Math.round(rnd(i, burst) * 14)
        return (
          <motion.span
            key={`${burst}-${i}`}
            className="absolute"
            style={{ left: `${6 + rnd(i, burst + 1) * 88}%`, width: size, height: size }}
            initial={{ y: -40, opacity: 0, rotate: 0, scale: 0.6 }}
            animate={{ y: [-40, 70 + rnd(i, burst + 2) * 40], opacity: [0, 1, 1, 0], rotate: (rnd(i, burst + 3) - 0.5) * 540, scale: [0.6, 1, 0.9] }}
            transition={{ duration: 0.9 + rnd(i, burst + 4) * 0.5, delay: rnd(i, burst + 5) * 0.35, ease: [0.3, 0, 0.8, 0.6] }}
          >
            <WolframIcon className="size-full" />
          </motion.span>
        )
      })}
    </div>
  )
}
