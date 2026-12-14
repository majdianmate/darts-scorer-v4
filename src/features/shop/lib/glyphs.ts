import { Beer, Cat, Clover, Coffee, Crown, Dices, Flame, Gem, Ghost, Heart, Moon, Music, Pizza, Rocket, ShieldCheck, Skull, Snowflake, Star, Sun, Swords, Target, Trophy, Zap, type LucideIcon } from 'lucide-react'
import type { GlyphKey } from './types'

/** A címkék ikonjai (lucide). */
export const GLYPHS: Record<GlyphKey, LucideIcon> = {
  bullseye: Target,
  flame: Flame,
  crown: Crown,
  star: Star,
  bolt: Zap,
  trophy: Trophy,
  heart: Heart,
  beer: Beer,
  skull: Skull,
  ghost: Ghost,
  coffee: Coffee,
  pizza: Pizza,
  rocket: Rocket,
  clover: Clover,
  gem: Gem,
  snowflake: Snowflake,
  sun: Sun,
  moon: Moon,
  cat: Cat,
  dice: Dices,
  music: Music,
  swords: Swords,
  shield: ShieldCheck,
}
