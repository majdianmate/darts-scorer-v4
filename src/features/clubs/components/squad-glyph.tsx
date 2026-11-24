import { Crosshair, Crown, Flame, Ghost, Navigation2, Rocket, Shield, Skull, Star, Target, Trophy, Zap, type LucideIcon } from 'lucide-react'

const MAP: Record<string, LucideIcon> = {
  dart: Navigation2, bullseye: Target, crown: Crown, flame: Flame, bolt: Zap, skull: Skull,
  star: Star, shield: Shield, trophy: Trophy, target: Crosshair, rocket: Rocket, ghost: Ghost,
}

export function SquadGlyph({ icon, className }: { icon: string | null; className?: string }) {
  const C = (icon && MAP[icon]) || Shield
  return <C className={className} strokeWidth={3} aria-hidden />
}