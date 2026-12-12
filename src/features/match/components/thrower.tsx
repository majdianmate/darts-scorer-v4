import { useEffect, useRef } from 'react'
import { PlayerTag } from '#/components/player-tag'
import { useEquippedFrame, useEquippedTag } from '#/features/shop/hooks/use-cosmetics'
import type { PlayerView } from '../lib/match-view'
import { PlayerAvatar } from './player-avatar'

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] ?? '').join('').toUpperCase() || '?'

/**
 * A most dobó játékos portréja a pontszám jobb alsó sarkában: profilkép keretben, alatta a neve.
 * Játékosváltáskor (és amikor a csapat dobása elkezdődik) a kép ugrálva becsúszik, a névcímke felcsúszik.
 * Csak elég széles panelen látszik (a játékos-sáv alul mindig megmutatja, ki dob). Mozgáscsökkentésnél nincs animáció.
 */
export function Thrower({ player, color }: { player: PlayerView; color: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLSpanElement>(null)
  const hasFrame = !!useEquippedFrame(player.userId)
  const hasTag = !!useEquippedTag(player.userId)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    frame.current?.animate(
      [
        { transform: 'translateX(70%) rotate(18deg) scale(0.55)', opacity: 0 },
        { transform: 'translateX(-6%) rotate(-2deg) scale(1.08)', opacity: 1, offset: 0.7 },
        { transform: 'translateX(0) rotate(3deg) scale(1)', opacity: 1 },
      ],
      { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
    )
    tag.current?.animate(
      [
        { transform: 'translate(-50%, 140%) rotate(-2deg)', opacity: 0 },
        { transform: 'translate(-50%, 0) rotate(-2deg)', opacity: 1 },
      ],
      { duration: 360, delay: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
    )
  }, [player.id])

  return (
    <div
      className={`absolute bottom-3 right-[3%] hidden @lg:block ${hasTag ? 'pb-6' : 'pb-2'}`}
      style={{ width: 'clamp(4.5rem, 12cqw, 8rem)' }}
    >
      <div ref={frame} className="rotate-3" style={{ transformOrigin: '50% 70%' }}>
        {hasFrame ? (
          <PlayerAvatar name={player.name} image={player.image} userId={player.userId} size="fill" className="drop-shadow-[4px_4px_0_#000]" />
        ) : (
          <div className="aspect-square w-full overflow-hidden border-[3px] border-black bg-white shadow-[4px_4px_0_#000]">
            {player.image ? (
              <img src={player.image} alt={player.name} className="size-full object-cover" draggable={false} />
            ) : (
              <span className="tp-display grid size-full place-items-center text-3xl text-black" style={{ background: color }}>
                {initials(player.name)}
              </span>
            )}
          </div>
        )}
      </div>
      <span
        ref={tag}
        className="absolute bottom-0 left-1/2 max-w-[115%] -translate-x-1/2 -rotate-2 truncate whitespace-nowrap bg-black px-2.5 py-0.5 text-xs font-black uppercase tracking-wide text-white"
      >
        {player.name}
      </span>
      <div className="mt-2 flex justify-center"><PlayerTag userId={player.userId} /></div>
    </div>
  )
}
