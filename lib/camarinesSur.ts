/**
 * Camarines Sur scope – app operates only within this province (Philippines)
 * Bounding box approximate: province boundaries
 */

import type { Coordinates } from './haversine';

// Camarines Sur approximate bounds (latitude/longitude)
const BOUNDS = {
  latMin: 13.2,
  latMax: 14.05,
  lngMin: 122.5,
  lngMax: 124.0,
};

/** Naga City center – default/fallback location */
export const CAMARINES_SUR_CENTER: Coordinates = {
  latitude: 13.6192,
  longitude: 123.1814,
};

export function isInCamarinesSur(coord: Coordinates): boolean {
  return (
    coord.latitude >= BOUNDS.latMin &&
    coord.latitude <= BOUNDS.latMax &&
    coord.longitude >= BOUNDS.lngMin &&
    coord.longitude <= BOUNDS.lngMax
  );
}

export const CAMARINES_SUR_LABEL = 'Camarines Sur';
