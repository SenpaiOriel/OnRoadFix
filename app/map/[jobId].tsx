import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/hooks/useLocation';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { PROBLEM_LABELS } from '@/lib/pricing';

export default function LiveMapScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const { allJobs, activeJob, userLocation, mechanicsInScope } = useApp();
  const { location: currentLocation } = useLocation();

  const job = useMemo(
    () =>
      allJobs.find((j) => j.id === jobId) ||
      (activeJob && activeJob.id === jobId ? activeJob : null),
    [allJobs, activeJob, jobId]
  );

  // Mechanic's current location (if they're en route)
  const mechanicLocation = useMemo(() => {
    if (!job || !user || !job.mechanicId) return null;
    
    // If current user is the mechanic, use their live location
    if (user.id === job.mechanicId && userLocation) {
      return userLocation;
    }
    
    // If viewing as owner, get mechanic's location from mechanicsInScope or job.mechanic
    if (user.id === job.ownerId) {
      const mechanic = mechanicsInScope.find((m) => m.id === job.mechanicId) || job.mechanic;
      if (mechanic) {
        return { latitude: mechanic.latitude, longitude: mechanic.longitude };
      }
    }
    
    // Fallback to job.mechanic location
    return job.mechanic ? { latitude: job.mechanic.latitude, longitude: job.mechanic.longitude } : null;
  }, [job, user, userLocation, mechanicsInScope]);

  // Car owner's location (from job)
  const ownerLocation = useMemo(() => {
    return job?.location ?? null;
  }, [job?.location]);

  const mapRef = useRef<any>(null);

  // Center map between both locations or on owner location
  const mapRegion = useMemo(() => {
    if (!ownerLocation) return null;
    if (mechanicLocation && ownerLocation) {
      const midLat = (ownerLocation.latitude + mechanicLocation.latitude) / 2;
      const midLng = (ownerLocation.longitude + mechanicLocation.longitude) / 2;
      const latDelta = Math.abs(ownerLocation.latitude - mechanicLocation.latitude) * 2.5;
      const lngDelta = Math.abs(ownerLocation.longitude - mechanicLocation.longitude) * 2.5;
      return {
        latitude: midLat,
        longitude: midLng,
        latitudeDelta: Math.max(latDelta, 0.01),
        longitudeDelta: Math.max(lngDelta, 0.01),
      };
    }
    return {
      latitude: ownerLocation.latitude,
      longitude: ownerLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }, [ownerLocation, mechanicLocation]);

  // Update map region when locations change (for live tracking)
  useEffect(() => {
    if (Platform.OS !== 'web' && mapRegion && mapRef.current?.animateToRegion) {
      mapRef.current.animateToRegion(mapRegion, 1000);
    }
  }, [mapRegion]);

  if (!job || !mapRegion) {
    return (
      <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <ThemedText type="title">Live Map</ThemedText>
        </View>
        <View style={styles.empty}>
          <ThemedText>Job not found or location unavailable.</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const isOwner = user?.id === job.ownerId;
  const isMechanic = user?.id === job.mechanicId;

  // Web: show a friendly message instead of native map (react-native-maps is native-only)
  if (Platform.OS === 'web') {
    return (
      <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ThemedText style={{ color: colors.primary, fontSize: 16 }}>← Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="title" style={styles.headerTitle}>
            Live Map
          </ThemedText>
          <View style={styles.backButton} />
        </View>
        <View style={[styles.infoBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <ThemedText style={[styles.infoText, { color: colors.textSecondary }]}>
            {PROBLEM_LABELS[job.problemType]}
          </ThemedText>
        </View>
        <View style={styles.empty}>
          <ThemedText style={[styles.infoText, { color: colors.textSecondary }]}>
            Live map is available on the mobile app. Open this job on your phone to track locations.
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  // Native (iOS/Android): use react-native-maps
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const RNMaps = require('react-native-maps');
  const NativeMapView = RNMaps.default as any;
  const NativeMarker = RNMaps.Marker as any;

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ThemedText style={{ color: colors.primary, fontSize: 16 }}>← Back</ThemedText>
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          Live Map
        </ThemedText>
        <View style={styles.backButton} />
      </View>
      <View style={[styles.infoBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <ThemedText style={[styles.infoText, { color: colors.textSecondary }]}>
          {PROBLEM_LABELS[job.problemType]}
        </ThemedText>
        {isOwner && mechanicLocation && (
          <ThemedText style={[styles.infoText, { color: colors.primary }]}>
            Mechanic location visible
          </ThemedText>
        )}
        {isMechanic && ownerLocation && (
          <ThemedText style={[styles.infoText, { color: colors.primary }]}>
            Customer location visible
          </ThemedText>
        )}
      </View>

      <NativeMapView
        ref={mapRef}
        style={styles.map}
        initialRegion={mapRegion}
        showsUserLocation
        showsMyLocationButton={false}
        mapType="standard"
        followsUserLocation={false}
      >
        {/* Car owner location marker */}
        {ownerLocation && (
          <NativeMarker
            coordinate={ownerLocation}
            title={isOwner ? 'Your location' : 'Customer location'}
            description={isOwner ? 'Where help is needed' : 'Service location'}
          >
            <View style={[styles.ownerMarker, { backgroundColor: colors.primary }]}>
              <ThemedText style={styles.markerText}>📍</ThemedText>
            </View>
          </NativeMarker>
        )}

        {/* Mechanic location marker (if assigned and en route/arrived) */}
        {mechanicLocation &&
          job.mechanicId &&
          (job.status === 'en_route' || job.status === 'arrived' || job.status === 'in_progress') && (
            <NativeMarker
              coordinate={mechanicLocation}
              title={isMechanic ? 'Your location' : 'Mechanic location'}
              description={
                job.status === 'en_route'
                  ? 'On the way'
                  : job.status === 'arrived'
                    ? 'Arrived'
                    : 'Working'
              }
            >
              <View style={[styles.mechanicMarker, { backgroundColor: colors.success }]}>
                <ThemedText style={styles.markerText}>🔧</ThemedText>
              </View>
            </NativeMarker>
          )}
      </NativeMapView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    minWidth: 70,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
  },
  infoBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  infoText: {
    fontSize: 13,
  },
  map: {
    flex: 1,
  },
  ownerMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  mechanicMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  markerText: {
    fontSize: 20,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
