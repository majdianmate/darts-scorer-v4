import { Beer, Crown, Flame, Heart, Star, Target, Trophy, Zap, type LucideIcon } from 'lucide-react'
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
}