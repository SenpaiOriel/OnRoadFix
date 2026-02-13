import { View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { formatPrice } from '@/lib/pricing';
import type { Job } from '@/types';
import { Colors, Radius, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface MechanicDashboardProps {
  /** Jobs assigned to this mechanic (accepted or completed) */
  myJobs: Job[];
  openRequestsCount: number;
}

export function MechanicDashboard({ myJobs, openRequestsCount }: MechanicDashboardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const completed = myJobs.filter((j) => j.status === 'completed');
  const totalEarnings = completed.reduce((sum, j) => sum + j.estimatedPrice, 0);
  const byPayMaya = completed
    .filter((j) => j.paymentMethod === 'paymaya')
    .reduce((sum, j) => sum + j.estimatedPrice, 0);
  const byGCash = completed
    .filter((j) => j.paymentMethod === 'gcash')
    .reduce((sum, j) => sum + j.estimatedPrice, 0);
  const byCash = completed
    .filter((j) => j.paymentMethod === 'cash')
    .reduce((sum, j) => sum + j.estimatedPrice, 0);

  return (
    <View style={[styles.dashboard, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.md]}>
      <ThemedText type="subtitle" style={styles.title}>
        Your dashboard
      </ThemedText>
      <View style={styles.row}>
        <View style={styles.stat}>
          <ThemedText style={[styles.statValue, { color: colors.primary }]}>
            {completed.length}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
            Jobs completed
          </ThemedText>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.stat}>
          <ThemedText style={[styles.statValue, { color: colors.primary }]}>
            {formatPrice(totalEarnings)}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
            Total earnings
          </ThemedText>
        </View>
      </View>
      <View style={[styles.paymentRow, { borderTopColor: colors.border }]}>
        <ThemedText style={[styles.paymentLabel, { color: colors.textSecondary }]}>
          Payment breakdown
        </ThemedText>
        <View style={styles.paymentItems}>
          <ThemedText style={styles.paymentItem}>
            PayMaya: {formatPrice(byPayMaya)}
          </ThemedText>
          <ThemedText style={styles.paymentItem}>
            GCash: {formatPrice(byGCash)}
          </ThemedText>
          <ThemedText style={styles.paymentItem}>
            Cash: {formatPrice(byCash)}
          </ThemedText>
        </View>
      </View>
      {openRequestsCount > 0 && (
        <View style={[styles.openBadge, { backgroundColor: colors.primaryLight }]}>
          <ThemedText style={[styles.openText, { color: colors.primary }]}>
            {openRequestsCount} open request{openRequestsCount !== 1 ? 's' : ''} available
          </ThemedText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dashboard: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.xl,
  },
  title: {
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 32,
  },
  paymentRow: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  paymentLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  paymentItems: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  paymentItem: {
    fontSize: 14,
    fontWeight: '600',
  },
  openBadge: {
    marginTop: Spacing.md,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  openText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
