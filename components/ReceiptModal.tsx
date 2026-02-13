import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { formatPrice, PROBLEM_LABELS } from '@/lib/pricing';
import { PAYMENT_LABELS } from '@/constants/payment';
import type { Job } from '@/types';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Radius, Spacing } from '@/constants/theme';

interface ReceiptModalProps {
  job: Job | null;
  visible: boolean;
  onClose: () => void;
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export function ReceiptModal({ job, visible, onClose }: ReceiptModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  if (!job) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View
          style={[styles.content, { backgroundColor: colors.surface }]}
          onStartShouldSetResponder={() => true}
        >
          <ThemedText type="subtitle" style={styles.title}>
            Receipt
          </ThemedText>
          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <ThemedText style={[styles.label, { color: colors.textSecondary }]}>Service</ThemedText>
            <ThemedText>{PROBLEM_LABELS[job.problemType]}</ThemedText>
          </View>
          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <ThemedText style={[styles.label, { color: colors.textSecondary }]}>Date</ThemedText>
            <ThemedText>{formatDate(job.completedAt ?? job.createdAt)}</ThemedText>
          </View>
          {job.mechanic && (
            <View style={[styles.row, { borderBottomColor: colors.border }]}>
              <ThemedText style={[styles.label, { color: colors.textSecondary }]}>Mechanic</ThemedText>
              <ThemedText>{job.mechanic.name}</ThemedText>
            </View>
          )}
          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <ThemedText style={[styles.label, { color: colors.textSecondary }]}>Amount</ThemedText>
            <ThemedText type="defaultSemiBold">{formatPrice(job.estimatedPrice)}</ThemedText>
          </View>
          {job.paymentMethod && (
            <View style={[styles.row, { borderBottomColor: colors.border }]}>
              <ThemedText style={[styles.label, { color: colors.textSecondary }]}>Payment</ThemedText>
              <ThemedText>{PAYMENT_LABELS[job.paymentMethod]}</ThemedText>
            </View>
          )}
          <TouchableOpacity
            style={[styles.closeButton, { backgroundColor: colors.primary }]}
            onPress={onClose}
          >
            <ThemedText style={styles.closeButtonText}>Close</ThemedText>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  content: {
    borderRadius: Radius.lg,
    padding: Spacing.xl,
  },
  title: {
    marginBottom: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  label: {
    fontSize: 14,
  },
  closeButton: {
    marginTop: Spacing.xl,
    padding: Spacing.md,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
