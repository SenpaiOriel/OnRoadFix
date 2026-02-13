import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { formatPrice, PROBLEM_LABELS } from '@/lib/pricing';
import type { Job } from '@/types';
import { Colors, Radius, Shadows, Spacing } from '@/constants/theme';
import { PAYMENT_LABELS } from '@/constants/payment';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { PressableScale } from './animations';
import { MechanicCard } from './MechanicCard';
import { StatusTimeline } from './StatusTimeline';
import { RateStars } from './RateStars';

interface JobStatusCardProps {
  job: Job;
  onNavigate?: () => void;
  onCancel?: () => void;
  onRate?: (rating: number) => void;
  onAccept?: () => void;
  onViewReceipt?: () => void;
  /** Open chat between owner and mechanic for this job */
  onOpenChat?: () => void;
  /** Open live map view showing both locations */
  onViewLiveMap?: () => void;
  showTimeline?: boolean;
  /** When false, mechanic name/card is hidden (e.g. mechanic viewing their own job) */
  showMechanicInfo?: boolean;
}

export function JobStatusCard({
  job,
  onNavigate,
  onCancel,
  onRate,
  onAccept,
  onViewReceipt,
  onOpenChat,
  onViewLiveMap,
  showTimeline = true,
  showMechanicInfo = true,
}: JobStatusCardProps) {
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
      <View style={styles.row}>
        <View style={styles.problemRow}>
          <ThemedText type="subtitle">{PROBLEM_LABELS[job.problemType]}</ThemedText>
          {job.isEmergency && (
            <View style={[styles.emergencyBadge, { backgroundColor: colors.error }]}>
              <ThemedText style={styles.emergencyBadgeText}>🚨 Emergency</ThemedText>
            </View>
          )}
        </View>
        <ThemedText type="defaultSemiBold">{formatPrice(job.estimatedPrice)}</ThemedText>
      </View>

      {job.paymentMethod && (
        <View style={[styles.paymentBadge, { backgroundColor: colors.primaryLight }]}>
          <ThemedText style={[styles.paymentText, { color: colors.primary }]}>
            Payment: {PAYMENT_LABELS[job.paymentMethod]}
          </ThemedText>
        </View>
      )}

      {job.customerNotes && (
        <View style={[styles.notesBox, { backgroundColor: colors.primaryLight, borderColor: colors.border }]}>
          <ThemedText style={[styles.notesLabel, { color: colors.textSecondary }]}>Customer note</ThemedText>
          <ThemedText style={styles.notesText}>{job.customerNotes}</ThemedText>
        </View>
      )}

      {job.status === 'en_route' && job.mechanicEtaMinutes != null && (
        <View style={[styles.etaBadge, { backgroundColor: colors.successLight }]}>
          <ThemedText style={[styles.etaText, { color: colors.success }]}>
            Arriving in ~{job.mechanicEtaMinutes} min
          </ThemedText>
        </View>
      )}

      {showTimeline && <StatusTimeline status={job.status} />}

      {showMechanicInfo && job.mechanic && (
        <MechanicCard mechanic={job.mechanic} showDistance={false} />
      )}

      {job.status === 'completed' && (
        <>
          {onViewReceipt && (
            <PressableScale
              style={[styles.receiptButton, { borderColor: colors.border }]}
              onPress={onViewReceipt}
            >
              <ThemedText style={[styles.receiptButtonText, { color: colors.primary }]}>
                View receipt
              </ThemedText>
            </PressableScale>
          )}
          {job.mechanic && (
            <View style={[styles.rateSection, { borderTopColor: colors.border }]}>
              <ThemedText style={styles.rateLabel}>
                {job.ownerRating != null ? 'Your rating' : 'Rate this service'}
              </ThemedText>
              <RateStars
                value={job.ownerRating ?? 0}
                onChange={onRate}
                readonly={job.ownerRating != null}
              />
            </View>
          )}
        </>
      )}

      {job.status === 'cancelled' && job.cancelReason && (
        <ThemedText style={[styles.cancelReason, { color: colors.textSecondary }]}>
          Cancelled: {job.cancelReason}
        </ThemedText>
      )}

      {/* Chat button available once a mechanic is assigned and job is not finished/cancelled */}
      {onOpenChat &&
        job.mechanicId &&
        job.status !== 'cancelled' &&
        job.status !== 'completed' && (
          <PressableScale
            style={[styles.button, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}
            onPress={onOpenChat}
          >
            <ThemedText style={{ fontWeight: '600', color: colors.primary }}>
              Open chat
            </ThemedText>
          </PressableScale>
        )}

      {onNavigate && job.status !== 'completed' && job.status !== 'cancelled' && (
        <>
          <PressableScale style={[styles.button, { backgroundColor: colors.primary }]} onPress={onNavigate}>
            <ThemedText style={styles.buttonText}>Open in Maps</ThemedText>
          </PressableScale>
          {onViewLiveMap &&
            job.mechanicId &&
            (job.status === 'en_route' || job.status === 'arrived' || job.status === 'in_progress') && (
              <PressableScale
                style={[styles.button, { backgroundColor: colors.success, marginTop: Spacing.sm }]}
                onPress={onViewLiveMap}
              >
                <ThemedText style={styles.buttonText}>View Live Map</ThemedText>
              </PressableScale>
            )}
        </>
      )}

      {onAccept && job.status === 'requested' && (
        <PressableScale style={[styles.button, styles.acceptButton, { backgroundColor: colors.success }]} onPress={onAccept}>
          <ThemedText style={styles.buttonText}>Accept job</ThemedText>
        </PressableScale>
      )}

      {onCancel && (job.status === 'requested' || job.status === 'accepted') && (
        <PressableScale style={styles.cancelButton} onPress={onCancel}>
          <ThemedText style={[styles.cancelText, { color: '#dc2626' }]}>
            Cancel request
          </ThemedText>
        </PressableScale>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  problemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  emergencyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  emergencyBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  paymentBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    marginTop: Spacing.sm,
  },
  paymentText: {
    fontSize: 12,
    fontWeight: '600',
  },
  notesBox: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  notesLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  notesText: {
    fontSize: 14,
  },
  etaBadge: {
    marginTop: Spacing.sm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.sm,
    alignSelf: 'flex-start',
  },
  etaText: {
    fontSize: 13,
    fontWeight: '600',
  },
  receiptButton: {
    marginTop: Spacing.md,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  receiptButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  cancelReason: {
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: Spacing.sm,
  },
  rateSection: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  rateLabel: {
    fontSize: 14,
    marginBottom: 6,
  },
  button: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  acceptButton: {
    marginTop: Spacing.sm,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  cancelButton: {
    marginTop: Spacing.sm,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
  },
});
