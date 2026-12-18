import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { useReduceMotion } from './reduce-motion'

/** Lista-elem: belépéskor sorban beesik (max 12 elemig késleltetve), átrendeződéskor simán csúszik, kikerüléskor kicsinyedve eltűnik (AnimatePresence alatt). */
export function StaggerItem({ index = 0, children, as = 'div' }: { index?: number; children: ReactNode; as?: 'div' | 'li' }) {
  const reduce = useReduceMotion()
  const Tag = as === 'li' ? motion.li : motion.div
  if (reduce) return as === 'li' ? <li>{children}</li> : <div>{children}</div>
  return (
    <Tag
      layout="position"
      initial={{ opacity: 0, y: 22, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 26, delay: Math.min(index, 12) * 0.04 } }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
    >
      {children}
    </Tag>
  )
}
