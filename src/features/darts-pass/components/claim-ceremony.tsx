import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { animate, motion, useReducedMotion } from 'motion/react'
import { Trophy } from 'lucide-react'
import { RARITY_META } from '#/features/shop/lib/meta'
import '../darts-pass.css'
import { bump, colorOf, findTarget } from '../lib/claim-ceremony'
import type { CeremonyData } from '../lib/claim-ceremony'
import { usePassThemeStyle } from './pass-theme'
import { RewardArt } from './reward-art'

const W = 240
const H = 330
const SPIN_MS = 2400
const REVEAL_MS = 1950
const HOLD_MS = 1500

/** Determinisztikus "véletlen" (ugyanaz a kép minden rendernél, nincs ugrálás). */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}

function Star({ size, color }: { size: number; color: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ display: 'block' }}
    >
      <path
        d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z"
        fill={color}
      />
    </svg>
  )
}

/** Egy szikra: a kártya közepéről kirepül, közben forog és elhalványul. */
function Spark({
  i,
  k,
  color,
  reach,
  delay,
  dur,
  size,
  loop,
}: {
  i: number
  k: number
  color: string
  reach: [number, number]
  delay: number
  dur: number
  size: [number, number]
  loop?: boolean
}) {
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
      animate={{
        x: Math.cos(a) * r,
        y: Math.sin(a) * r + (loop ? 0 : 30),
        opacity: [0, 1, 1, 0],
        scale: [0, 1, 0.8, 0],
        rotate: (rnd(i, k + 4) - 0.5) * 240,
      }}
      transition={{
        duration: dur,
        delay,
        ease: 'easeOut',
        times: [0, 0.2, 0.7, 1],
        ...(loop
          ? { repeat: Infinity, repeatDelay: 0.3 + rnd(i, k + 5) * 1.4 }
          : {}),
      }}
    >
      <Star size={s} color={white ? '#fff' : color} />
    </motion.span>
  )
}

/**
 * Az átvétel-animáció: a kártya kiszáll a sávból a képernyő közepére, egyre gyorsabban forog, lelassul, és felvillan a nyeremény.
 * Csillogó szikrák jönnek a kártya mögül, a kártya egy kicsit marad (csillanással), majd összemegy és a sidebar megfelelő eleméhez repül
 * (Shop / Wallet; a cél a `data.target`). Kattintás vagy Esc átugorja a várakozást. Csökkentett mozgásnál nincs forgás és repülés, csak áttűnés.
 */
export function ClaimCeremony({
  data,
  onDone,
}: {
  data: CeremonyData
  onDone: () => void
}) {
  const reduce = useReducedMotion()
  const theme = usePassThemeStyle()
  const backdrop = useRef<HTMLDivElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const flip = useRef<HTMLDivElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const skip = useRef<(() => void) | null>(null)
  const [revealed, setRevealed] = useState(false)
  const { view } = data
  const color = colorOf(view.rarity)
  const label =
    view.rarity === 'MYTHIC'
      ? 'Mythic'
      : view.rarity
        ? RARITY_META[view.rarity].label
        : 'Reward'

  const start = useMemo(() => {
    const r = data.from
    const inView =
      r &&
      r.width > 0 &&
      r.bottom > 0 &&
      r.top < window.innerHeight &&
      r.right > 0 &&
      r.left < window.innerWidth
    if (!r || !inView) return { x: 0, y: window.innerHeight * 0.35, s: 0.35 }
    return {
      x: r.left + r.width / 2 - window.innerWidth / 2,
      y: r.top + r.height / 2 - window.innerHeight / 2,
      s: Math.max(0.3, Math.min(1, r.width / W)),
    }
  }, [data.from])

  useEffect(() => {
    const st: { dead: boolean } = { dead: false }
    const isDead = () => st.dead
    const timers: number[] = []
    const wait = (ms: number) =>
      new Promise<void>((res) => timers.push(window.setTimeout(res, ms)))
    const skippable = (ms: number) =>
      new Promise<void>((res) => {
        skip.current = res
        timers.push(window.setTimeout(res, ms))
      })
    const onKey = (e: KeyboardEvent) =>
      (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') &&
      skip.current?.()
    window.addEventListener('keydown', onKey)

    const run = async () => {
      const bd = backdrop.current
      const w = wrap.current
      const f = flip.current
      const fl = flash.current
      if (!bd || !w || !f || !fl) return onDone()
      animate(bd, { opacity: [0, 1] }, { duration: 0.3 })

      if (reduce) {
        setRevealed(true)
        animate(w, { opacity: [0, 1], scale: [0.9, 1] }, { duration: 0.3 })
        await skippable(HOLD_MS)
        animate(w, { opacity: 0 }, { duration: 0.3 })
        await animate(bd, { opacity: 0 }, { duration: 0.3 })
        return isDead() ? undefined : onDone()
      }

      // 1) Kiszáll a sávból a képernyő közepére, közben egyre gyorsabban forog, majd lelassul
      animate(
        w,
        {
          x: [start.x, 0],
          y: [start.y, 0],
          scale: [start.s, 1.1],
          opacity: [1, 1],
        },
        { duration: 1, ease: [0.2, 0.8, 0.2, 1] },
      )
      const spin = animate(
        f,
        { rotateY: [0, 360 * 6] },
        { duration: SPIN_MS / 1000, ease: [0.7, 0, 0.25, 1] },
      )
      await wait(REVEAL_MS)
      if (isDead()) return
      // 2) Felvillan a nyeremény
      setRevealed(true)
      animate(fl, { opacity: [0, 0.95, 0] }, { duration: 0.55 })
      animate(
        w,
        { scale: [1.1, 1.28, 1.18] },
        { duration: 0.6, ease: 'easeOut' },
      )
      await spin
      if (isDead()) return
      // 3) Marad egy kicsit (csillanással), kattintásra tovább
      await skippable(HOLD_MS)
      if (isDead()) return
      // 4) Összemegy és a sidebar megfelelő eleméhez repül
      const t = findTarget(data.target)
      const tr = t?.getBoundingClientRect()
      const tx = tr ? tr.left + tr.width / 2 - window.innerWidth / 2 : 0
      const ty = tr
        ? tr.top + tr.height / 2 - window.innerHeight / 2
        : window.innerHeight * 0.6
      animate(bd, { opacity: 0 }, { duration: 0.5, delay: 0.2 })
      await animate(
        w,
        { x: tx, y: ty, scale: 0.08, rotate: -14, opacity: [1, 1, 0] },
        { duration: 0.8, ease: [0.55, 0, 0.9, 0.5], times: [0, 0.85, 1] },
      )
      if (isDead()) return
      if (t) bump(t)
      onDone()
    }
    void run()
    return () => {
      st.dead = true
      timers.forEach((id) => window.clearTimeout(id))
      window.removeEventListener('keydown', onKey)
    }
    // az animáció egyszer fut le ennél az adatnál
  }, [])

  const stripe = view.rarity === 'MYTHIC' ? 'var(--dp-milestone)' : color
  return createPortal(
    <div
      role="dialog"
      aria-label="Reward claimed"
      className="clubs fixed inset-0 z-[70] grid place-items-center overflow-hidden"
      style={theme}
      onClick={() => skip.current?.()}
    >
      <div
        ref={backdrop}
        className="absolute inset-0 bg-black/75"
        style={{ opacity: 0 }}
      />
      <p className="sr-only" aria-live="polite">
        {revealed ? `You received ${view.title}` : 'Opening reward'}
      </p>

      {/* Fény a kártya mögött és a szikrák */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-0">
        {revealed && (
          <motion.span
            aria-hidden="true"
            className="absolute rounded-full"
            style={{
              width: 520,
              height: 520,
              marginLeft: -260,
              marginTop: -260,
              background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
            }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.6, 0.35], scale: [0.4, 1.1, 1] }}
            transition={{ duration: 0.9 }}
          />
        )}
        {!reduce &&
          Array.from({ length: 16 }, (_, i) => (
            <Spark
              key={`a${i}`}
              i={i}
              k={1}
              color={color}
              reach={[110, 230]}
              delay={0.5 + i * 0.09}
              dur={1.3}
              size={[8, 16]}
            />
          ))}
        {revealed &&
          !reduce &&
          Array.from({ length: 34 }, (_, i) => (
            <Spark
              key={`b${i}`}
              i={i}
              k={7}
              color={color}
              reach={[140, 420]}
              delay={i * 0.012}
              dur={1.1 + rnd(i, 9) * 0.6}
              size={[10, 26]}
            />
          ))}
        {revealed &&
          !reduce &&
          Array.from({ length: 10 }, (_, i) => (
            <Spark
              key={`c${i}`}
              i={i}
              k={13}
              color="#fff"
              reach={[150, 210]}
              delay={0.4 + i * 0.15}
              dur={1.2}
              size={[6, 12]}
              loop
            />
          ))}
      </div>

      {/* A kártya: a wrap mozog és nagyít, a flip forog */}
      <div
        ref={wrap}
        className="absolute"
        style={{
          width: W,
          height: H,
          left: '50%',
          top: '50%',
          marginLeft: -W / 2,
          marginTop: -H / 2,
          perspective: 1200,
          transform: `translate(${start.x}px, ${start.y}px) scale(${start.s})`,
          opacity: reduce ? 0 : 1,
        }}
      >
        <div
          ref={flip}
          className="relative size-full"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Hátoldal */}
          <div
            className="dp-back-pattern mt-box absolute inset-0 grid place-items-center"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <Trophy
              className="size-16 text-white drop-shadow"
              strokeWidth={2.5}
            />
          </div>
          {/* Előlap: felfedés előtt kérdőjel */}
          <div
            className="mt-box absolute inset-0 flex flex-col overflow-hidden bg-card text-foreground"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div
              className="flex h-8 shrink-0 items-center justify-between px-3 font-mono text-[11px] font-black uppercase"
              style={{
                background: revealed ? stripe : undefined,
                color: revealed ? '#0B1220' : undefined,
              }}
            >
              <span>{revealed ? label : '???'}</span>
              <span>{revealed ? '✦' : ''}</span>
            </div>
            <div className="relative grid flex-1 place-items-center">
              <div className="relative grid size-40 place-items-center rounded-full border-2 border-dashed border-foreground/20">
                <span
                  className="absolute size-[62%] rotate-45 border-[3px]"
                  style={{
                    borderColor: revealed ? color : 'currentColor',
                    boxShadow: '4px 4px 0 rgb(0 0 0 / 0.35)',
                    opacity: revealed ? 1 : 0.3,
                  }}
                />
                {revealed ? (
                  <RewardArt view={view} size={92} className="relative" />
                ) : (
                  <span className="cl-display relative text-6xl opacity-40">
                    ?
                  </span>
                )}
              </div>
            </div>
            <div className="shrink-0 px-4 pb-3 text-center">
              <p className="font-mono text-[10px] font-bold uppercase text-muted-foreground">
                {revealed ? view.sub : '\u00a0'}
              </p>
              <p
                className="cl-display text-xl uppercase"
                style={{ lineHeight: 1.05 }}
              >
                {revealed ? view.title : '\u00a0'}
              </p>
            </div>
            <span
              className="h-2 w-full shrink-0"
              style={{ background: revealed ? stripe : '#9CA3AF' }}
            />
            {revealed && <span className="dp-sheen" />}
            <div
              ref={flash}
              className="pointer-events-none absolute inset-0 bg-white"
              style={{ opacity: 0 }}
            />
          </div>
        </div>
      </div>

      {data.note && revealed && (
        <p className="mt-box-sm absolute bottom-[10vh] max-w-sm bg-card px-3 py-2 text-center text-sm font-bold text-foreground">
          {data.note}
        </p>
      )}
      <p className="absolute bottom-4 font-mono text-[10px] font-black uppercase tracking-widest text-white/60">
        Click to skip
      </p>
    </div>,
    document.body,
  )
}
