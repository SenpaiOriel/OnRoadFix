/**
 * Pricing Algorithm (MVP: Rule-based)
 * Factors: Distance, Problem type, Time (night/emergency), Demand
 * Can upgrade later to dynamic pricing or ML
 */

export type ProblemType =
  | 'flat_tire'
  | 'battery'
  | 'out_of_fuel'
  | 'lockout'
  | 'general_breakdown'
  | 'other';

export interface PricingFactors {
  distanceKm: number;
  problemType: ProblemType;
  isNight: boolean;
  isEmergency: boolean;
  demandMultiplier?: number; // 1.0 = normal, >1 = surge
}

const BASE_PRICES: Record<ProblemType, number> = {
  flat_tire: 25,
  battery: 35,
  out_of_fuel: 30,
  lockout: 40,
  general_breakdown: 50,
  other: 45,
};

const PER_KM_RATE = 1.5;
const NIGHT_SURCHARGE = 1.2;   // 20% at night
const EMERGENCY_SURCHARGE = 1.3; // 30% for emergency

/**
 * Estimate service cost (rule-based)
 */
export function estimatePrice(factors: PricingFactors): number {
  let total = BASE_PRICES[factors.problemType];
  total += factors.distanceKm * PER_KM_RATE;
  if (factors.isNight) total *= NIGHT_SURCHARGE;
  if (factors.isEmergency) total *= EMERGENCY_SURCHARGE;
  if (factors.demandMultiplier && factors.demandMultiplier > 1) {
    total *= factors.demandMultiplier;
  }
  return Math.round(total * 100) / 100;
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export const PROBLEM_LABELS: Record<ProblemType, string> = {
  flat_tire: 'Flat tire',
  battery: 'Dead battery',
  out_of_fuel: 'Out of fuel',
  lockout: 'Locked out',
  general_breakdown: 'General breakdown',
  other: 'Other',
};
