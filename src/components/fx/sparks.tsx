import { motion } from 'motion/react'

/** Determinisztikus "véletlen" (ugyanaz a kép minden rendernél, nincs ugrálás). */
export const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}

export function Star({ size, color }: { size: number; color: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
      <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" fill={color} />
    </svg>
  )
}

interface SparkProps {
  i: number
  k: number
  color: string
  reach: [number, number]
  delay: number
  dur: number
  size: [number, number]
  /** Végtelenül ismétlődő csillogás (a kártya mellett). */
  loop?: boolean
}

/** Egy szikra: a szülő közepéről kirepül (a szülő `relative`), közben forog és elhalványul. */
export function Spark({ i, k, color, reach, delay, dur, size, loop }: SparkProps) {
  const a = rnd(i, k) * Math.PI * 2
  const r = reach[0] + rnd(i, k + 1) * (reach[1] - reach[0])
  const s = size[0] + rnd(i, k + 2) * (size[1] - size[0])
  const white = rnd(i, k + 3) > 0.55
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{ marginLeft: -s / 2, marginTop: -s / 2 }}
      initial={{ x: 0, y: 0, opacity: 0, scale: 0, rotate: 0 }}
      animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r + (loop ? 0 : 30), opacity: [0, 1, 1, 0], scale: [0, 1, 0.8, 0], rotate: (rnd(i, k + 4) - 0.5) * 240 }}
      transition={{ duration: dur, delay, ease: 'easeOut', times: [0, 0.2, 0.7, 1], ...(loop ? { repeat: Infinity, repeatDelay: 0.3 + rnd(i, k + 5) * 1.4 } : {}) }}
    >
      <Star size={s} color={white ? '#fff' : color} />
    </motion.span>
  )
}
