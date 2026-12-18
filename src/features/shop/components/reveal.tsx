import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { useReduceMotion } from '#/components/fx/reduce-motion'

/** Egy rács-elem: szűrésnél / fülváltásnál egymás után "beesik", a többi simán átrendeződik (`layout`), ami kikerül, kicsinyedve eltűnik. */
export function Reveal({ index = 0, children }: { index?: number; children: ReactNode }) {
  const reduce = useReduceMotion()
  if (reduce) return <div>{children}</div>
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 26, delay: Math.min(index, 12) * 0.04 } }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
    >
      {children}
    </motion.div>
  )
}
