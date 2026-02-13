/**
 * Job Allocation / Dispatch Algorithm
 * Purpose: Decide which mechanic gets the job
 * Uses: Weighted Scoring – Distance 40%, Rating 30%, Response Time 20%, Availability 10%
 * Lowest score wins (first-come-first-serve in MVP can override)
 */

export interface MechanicForDispatch {
  id: string;
  distanceKm: number;
  rating: number;
  responseTimeMinutes: number;
  isAvailable: boolean;
  acceptanceRate?: number;
}

const WEIGHTS = {
  distance: 0.4,
  rating: 0.3,
  responseTime: 0.2,
  availability: 0.1,
};

/** Normalize value to 0–1 (lower is better for distance & response time) */
function normalizeDistance(km: number, maxKm: number = 50): number {
  return Math.min(1, km / maxKm);
}

function normalizeRating(rating: number, maxRating: number = 5): number {
  return 1 - rating / maxRating; // higher rating = lower score
}

function normalizeResponseTime(min: number, maxMin: number = 30): number {
  return Math.min(1, min / maxMin);
}

/**
 * Compute dispatch score. Lower = better candidate.
 * Score = (Distance × 40%) + (Rating × 30%) + (Response Time × 20%) + (Availability × 10%)
 */
export function computeDispatchScore(mechanic: MechanicForDispatch): number {
  const distanceScore = normalizeDistance(mechanic.distanceKm) * WEIGHTS.distance;
  const ratingScore = normalizeRating(mechanic.rating) * WEIGHTS.rating;
  const responseScore =
    normalizeResponseTime(mechanic.responseTimeMinutes) * WEIGHTS.responseTime;
  const availabilityScore = mechanic.isAvailable ? 0 : 1 * WEIGHTS.availability;

  return distanceScore + ratingScore + responseScore + availabilityScore;
}

/**
 * Rank mechanics by dispatch score (best first)
 */
export function rankMechanicsForDispatch(
  mechanics: MechanicForDispatch[]
): MechanicForDispatch[] {
  return [...mechanics].sort(
    (a, b) => computeDispatchScore(a) - computeDispatchScore(b)
  );
}
