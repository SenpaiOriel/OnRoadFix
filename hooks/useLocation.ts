import { useCallback, useEffect, useState } from 'react';
import type { Coordinates } from '@/lib/haversine';
import { CAMARINES_SUR_CENTER } from '@/lib/camarinesSur';

/**
 * Get current GPS location. Uses expo-location when available;
 * falls back to Camarines Sur center (Naga) for web/simulator.
 */
export function useLocation(defaultCoords?: Coordinates) {
  const fallback: Coordinates = defaultCoords ?? CAMARINES_SUR_CENTER;

  const [location, setLocation] = useState<Coordinates | null>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const expoLocation = await import('expo-location').catch(() => null);
      if (!expoLocation?.getCurrentPositionAsync) {
        setLocation(fallback);
        setLoading(false);
        return;
      }
      const { getCurrentPositionAsync, requestForegroundPermissionsAsync } = expoLocation;
      const { status } = await requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied');
        setLocation(fallback);
        return;
      }
      const pos = await getCurrentPositionAsync({ accuracy: 5 });
      setLocation({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to get location');
      setLocation(fallback);
    } finally {
      setLoading(false);
    }
  }, [fallback.latitude, fallback.longitude]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { location, loading, error, refresh };
}
