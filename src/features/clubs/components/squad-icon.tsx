import { Crosshair, Crown, Flame, Ghost, Navigation2, Rocket, Shield, Skull, Star, Target, Trophy, Zap, type LucideIcon } from 'lucide-react'

export const SQUAD_ICONS = ['dart', 'bullseye', 'crown', 'flame', 'bolt', 'skull', 'star', 'shield', 'trophy', 'target', 'rocket', 'ghost'] as const
export type SquadIconName = (typeof SQUAD_ICONS)[number]

const MAP: Record<SquadIconName, LucideIcon> = {
  dart: Navigation2, bullseye: Target, crown: Crown, flame: Flame, bolt: Zap, skull: Skull,
  star: Star, shield: Shield, trophy: Trophy, target: Crosshair, rocket: Rocket, ghost: Ghost,
}

/** A squad ikonja (az adatbázisban sima string; ismeretlen vagy üres → pajzs). */
export function SquadIcon({ icon, className, strokeWidth = 3 }: { icon: string | null; className?: string; strokeWidth?: number }) {
  const C = (icon && MAP[icon as SquadIconName]) || Shield
  return <C className={className} strokeWidth={strokeWidth} aria-hidden />
}