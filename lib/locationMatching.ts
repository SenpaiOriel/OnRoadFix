/**
 * Location Matching Algorithm – K-Nearest Neighbors (KNN)
 * Purpose: Match car owner with nearest available mechanics
 */

import type { Coordinates } from './haversine';
import { haversineDistance } from './haversine';

export interface MechanicLocation {
  id: string;
  latitude: number;
  longitude: number;
}

/**
 * Find K nearest mechanics to a given location (KNN)
 * @param userLocation – Car owner's GPS
 * @param mechanics – List of available mechanics with lat/lng
 * @param k – Number of nearest to return (default 10)
 */
export function findNearestMechanics<K extends MechanicLocation>(
  userLocation: Coordinates,
  mechanics: K[],
  k: number = 10
): Array<K & { distanceKm: number }> {
  const withDistance = mechanics.map((m) => ({
    ...m,
    distanceKm: haversineDistance(userLocation, {
      latitude: m.latitude,
      longitude: m.longitude,
    }),
  }));

  withDistance.sort((a, b) => a.distanceKm - b.distanceKm);
  return withDistance.slice(0, k);
}
