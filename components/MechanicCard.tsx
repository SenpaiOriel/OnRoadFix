import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Radius, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatDistance } from '@/lib/haversine';
import { formatRating } from '@/lib/ratingTrust';
import type { Mechanic } from '@/types';

interface MechanicCardProps {
  mechanic: Mechanic & { distanceKm?: number };
  showDistance?: boolean;
}

export function MechanicCard({ mechanic, showDistance = true }: MechanicCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <ThemedView
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        Shadows.md,
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <ThemedText type="defaultSemiBold" style={styles.avatarText}>
            {mechanic.name.charAt(0)}
          </ThemedText>
        </View>
        <View style={styles.info}>
          <ThemedText type="defaultSemiBold">{mechanic.name}</ThemedText>
          <ThemedText style={styles.meta}>
            ★ {formatRating(mechanic.rating)} · {mechanic.totalJobs} jobs
            {mechanic.responseTimeMinutes ? ` · ~${mechanic.responseTimeMinutes} min` : ''}
          </ThemedText>
          {showDistance && mechanic.distanceKm != null && (
            <ThemedText style={styles.distance}>
              {formatDistance(mechanic.distanceKm)} away
            </ThemedText>
          )}
        </View>
      </View>
      {!mechanic.isAvailable && (
        <ThemedText style={styles.unavailable}>Currently unavailable</ThemedText>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
  },
  info: {
    flex: 1,
  },
  meta: {
    fontSize: 13,
    opacity: 0.8,
    marginTop: 2,
  },
  distance: {
    fontSize: 13,
    marginTop: 2,
  },
  unavailable: {
    fontSize: 12,
    color: '#c00',
    marginTop: 8,
  },
});
