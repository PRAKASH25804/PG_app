import { PgHostel, UserAccount } from '../types/models';

export interface SmartMatchResult {
  score: number;
  label: string;
  reasons: string[];
}

export interface MonthlyCostBreakdown {
  baseRent: number;
  foodEstimate: number;
  utilitiesEstimate: number;
  totalMonthly: number;
  securityDeposit: number;
}

export function computeSmartMatch(pg: PgHostel, user: UserAccount | null): SmartMatchResult {
  let score = 74;
  const reasons: string[] = [];

  if (user) {
    if (
      (user.gender === 'Male' && (pg.gender === 'Boys' || pg.gender === 'Unisex')) ||
      (user.gender === 'Female' && (pg.gender === 'Girls' || pg.gender === 'Unisex')) ||
      (user.gender === 'Other' && pg.gender === 'Unisex')
    ) {
      score += 8;
      reasons.push(`Matches ${pg.gender} preference`);
    } else {
      score -= 18;
    }

    if (user.occupation === 'Studying') {
      if (pg.food === 'With food') {
        score += 6;
        reasons.push('Includes daily meals for students');
      }
      if (pg.sharing.includes(2) || pg.sharing.includes(3)) {
        score += 4;
        reasons.push('Student-friendly sharing options');
      }
      if (pg.features.some((f) => f.toLowerCase().includes('wifi'))) {
        score += 4;
        reasons.push('Study-ready high-speed WiFi');
      }
    } else {
      if (pg.roomType === 'AC' || pg.roomType === 'AC & Non-AC') {
        score += 5;
        reasons.push('AC comfort for working professionals');
      }
      if (pg.sharing.includes(1) || pg.sharing.includes(2)) {
        score += 5;
        reasons.push('Private / twin room availability');
      }
      if (pg.features.some((f) => f.toLowerCase().includes('washing'))) {
        score += 4;
        reasons.push('Washing machine saves weekday time');
      }
    }
  } else {
    reasons.push('Verified amenities & transparent pricing');
  }

  if (pg.verified) {
    score += 3;
  }

  const clamped = Math.max(55, Math.min(99, score));
  const label =
    clamped >= 90
      ? 'Top Match'
      : clamped >= 82
      ? 'Great Fit'
      : clamped >= 72
      ? 'Good Match'
      : 'Explore';

  return {
    score: clamped,
    label,
    reasons: reasons.slice(0, 3),
  };
}

export function computeMonthlyCostEstimate(
  pg: PgHostel,
  sharingChoice: number,
  includeOptionalMeals: boolean
): MonthlyCostBreakdown {
  const spread = Math.max(0, pg.rentMax - pg.rentMin);
  // Single sharing sits near rentMax; higher sharing sits closer to rentMin
  let ratio = 0.5;
  if (sharingChoice <= 1) ratio = 1;
  else if (sharingChoice === 2) ratio = 0.65;
  else if (sharingChoice === 3) ratio = 0.3;
  else ratio = 0;

  const baseRent = Math.round((pg.rentMin + spread * ratio) / 100) * 100;
  const foodEstimate =
    pg.food === 'With food' ? 0 : includeOptionalMeals ? 3200 : 0;
  const utilitiesEstimate = pg.roomType === 'Non-AC' ? 350 : 650;
  const totalMonthly = baseRent + foodEstimate + utilitiesEstimate;
  const securityDeposit = baseRent * (pg.depositMonths ?? 1);

  return {
    baseRent,
    foodEstimate,
    utilitiesEstimate,
    totalMonthly,
    securityDeposit,
  };
}
