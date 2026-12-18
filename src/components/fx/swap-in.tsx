import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { useReduceMotion } from './reduce-motion'

/** A tartalom a `id` változásakor újra beúszik (a régi kifakul): tételváltásnál, felpróbálásnál. */
export function SwapIn({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const reduce = useReduceMotion()
  return (
    <motion.div key={id} className={className} initial={reduce ? false : { opacity: 0, y: 10, scale: 0.96, rotate: -1.5 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }}>
      {children}
    </motion.div>
  )
}
