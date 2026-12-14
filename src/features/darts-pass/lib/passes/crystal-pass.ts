import { definePass } from "../define-pass";
import { CRYSTAL_PASS_REWARDS } from "./rewards/rewards-crystal-pass";


/** Prémiumos, határidős pass: 1000 Wolframért vehető meg, a prémium sáv Wolfram-jutalmai ennek 90%-át (900) adják vissza. */
export default definePass({
  id: 'crystal-pass',
  order: 10,
  name: 'Crystal Pass',
  maxLevel: 30,
  levelCost: (n) => 100 + 10 * n,
  premiumPrice: 1000,
  rewards: CRYSTAL_PASS_REWARDS,
  // Kristály téma: babakék és rózsaszín átmenet
  theme: {
    accent: '#7CC8F5',
    accentDeep: '#3B82C4',
    accentSoft: '#C9ECFF',
    onAccent: '#0B1B33',
    premium: '#F9A8D4',
    milestone: ['#3B82C4', '#7CC8F5', '#F9A8D4'],
    backdrop: { base: '#0E1526', glow: 'rgb(124 200 245 / 0.22)' },
  },
  // Határidős pass (csak megjelenítés: a szalag a passok listáján); `null` = végtelen
  endsAt: '2027-03-31T23:59:59+02:00',
})
