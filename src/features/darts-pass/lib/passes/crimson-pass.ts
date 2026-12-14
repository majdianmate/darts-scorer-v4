import { definePass } from "../define-pass";
import { CRIMSON_PASS_REWARDS } from "./rewards/rewards-crimson-pass";


/** Az alap pass: nincs prémium sáv, minden jutalom a FREE sávban van, örökké megszerezhető. */
export default definePass({
  id: 'crimson-pass',
  order: 0,
  name: 'Crimson Pass',
  maxLevel: 30,
  // Szintenként 10-zel több, így a vége nehezebb: összesen 12 150 XP a 30. szintig
  levelCost: (n) => 100 + 10 * n,
  premiumPrice: null,
  rewards: CRIMSON_PASS_REWARDS,
  // Crimson téma
  theme: {
    accent: '#DC2646',
    accentDeep: '#7F1226',
    accentSoft: '#FDA4B4',
    onAccent: '#FFFFFF',
    premium: '#F5B942',
    milestone: ['#7F1226', '#E11D48', '#FB923C'],
    backdrop: { base: '#10131C', glow: 'rgb(225 29 72 / 0.20)' },
  },
  endsAt: null,
})