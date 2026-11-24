import { Crosshair, Crown, Flame, Ghost, Navigation2, Rocket, Shield, Skull, Star, Target, Trophy, Zap, type LucideIcon } from 'lucide-react'
import type { SquadIcon as Icon } from '../types/club.types'
export { SQUAD_ICONS } from '../lib/squad-icons'

const MAP: Record<Icon, LucideIcon> = {
  dart: Navigation2, bullseye: Target, crown: Crown, flame: Flame, bolt: Zap, skull: Skull,
  star: Star, shield: Shield, trophy: Trophy, target: Crosshair, rocket: Rocket, ghost: Ghost,
}

export function SquadIcon({ icon, className, strokeWidth = 3 }: { icon: Icon | null; className?: string; strokeWidth?: number }) {
  const C = (icon && MAP[icon]) || Shield
  return <C className={className} strokeWidth={strokeWidth} aria-hidden />
}