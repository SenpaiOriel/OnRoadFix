/**
 * Rating & Trust Algorithm
 * - Average weighted rating (recent ratings weighted more)
 * - Low-rating penalty for display/ranking
 */

export interface RatingInput {
  value: number; // 1-5
  createdAt: Date;
}

const RECENT_WEIGHT = 1.5; // weight for ratings in last 90 days
const OLD_WEIGHT = 1;

/**
 * Weighted average rating (recent ratings count more)
 */
export function weightedAverageRating(ratings: RatingInput[]): number {
  if (ratings.length === 0) return 0;
  const now = Date.now();
  const ninetyDays = 90 * 24 * 60 * 60 * 1000;

  let sum = 0;
  let totalWeight = 0;

  for (const r of ratings) {
    const age = now - r.createdAt.getTime();
    const weight = age <= ninetyDays ? RECENT_WEIGHT : OLD_WEIGHT;
    sum += r.value * weight;
    totalWeight += weight;
  }

  return totalWeight === 0 ? 0 : sum / totalWeight;
}

/**
 * Simple average (for MVP)
 */
export function averageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  return ratings.reduce((a, b) => a + b, 0) / ratings.length;
}

/**
 * Low-rating penalty factor (0-1). Used to reduce visibility of low-rated mechanics.
 */
export function lowRatingPenalty(averageRating: number, minRating: number = 3): number {
  if (averageRating >= minRating) return 1;
  return Math.max(0, averageRating / minRating);
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}
