import { useCallback, useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { FadeInView } from '@/components/animations';
import { JobStatusCard } from '@/components/JobStatusCard';
import { MechanicDashboard } from '@/components/MechanicDashboard';
import { ReceiptModal } from '@/components/ReceiptModal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CANCEL_REASONS } from '@/constants/cancelReason';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Radius, Spacing } from '@/constants/theme';
import type { CancelReason, Job } from '@/types';

export default function JobsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const router = useRouter();
  const [receiptJob, setReceiptJob] = useState<Job | null>(null);
  const [cancelJobId, setCancelJobId] = useState<string | null>(null);
  const [jobFilter, setJobFilter] = useState<'all' | 'active' | 'history'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const {
    activeJob,
    myJobs,
    allJobs,
    openRequests,
    updateJobStatus,
    clearActiveJob,
    acceptJob,
    rateJob,
    setJobCancelReason,
  } = useApp();

  const myJobsFiltered =
    user?.role === 'owner' ? myJobs.filter((j) => j.ownerId === user.id) : [];
  const myJobsByFilterBase =
    user?.role === 'owner'
      ? jobFilter === 'active'
        ? myJobsFiltered.filter((j) => j.status !== 'completed' && j.status !== 'cancelled')
        : jobFilter === 'history'
          ? myJobsFiltered.filter((j) => j.status === 'completed')
          : myJobsFiltered
      : [];
  const myJobsByFilter = useMemo(() => {
    if (!searchQuery.trim()) return myJobsByFilterBase;
    const query = searchQuery.toLowerCase();
    return myJobsByFilterBase.filter((j) =>
      j.customerNotes?.toLowerCase().includes(query) ||
      j.problemType.toLowerCase().includes(query) ||
      j.mechanic?.name.toLowerCase().includes(query)
    );
  }, [myJobsByFilterBase, searchQuery]);
  const myAcceptedAsMechanicBase =
    user?.role === 'mechanic' && user?.id
      ? allJobs.filter((j) => j.mechanicId === user.id && j.status !== 'requested')
      : [];
  const myAcceptedAsMechanic = useMemo(() => {
    if (!searchQuery.trim()) return myAcceptedAsMechanicBase;
    const query = searchQuery.toLowerCase();
    return myAcceptedAsMechanicBase.filter((j) =>
      j.customerNotes?.toLowerCase().includes(query) ||
      j.problemType.toLowerCase().includes(query) ||
      j.paymentMethod?.toLowerCase().includes(query)
    );
  }, [myAcceptedAsMechanicBase, searchQuery]);

  const openMaps = useCallback((lat: number, lng: number) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url).catch(() => {});
  }, []);

  const handleCancelPress = useCallback((jobId: string) => {
    setCancelJobId(jobId);
  }, []);

  const handleCancelWithReason = useCallback(
    (reason: CancelReason) => {
      if (cancelJobId) {
        setJobCancelReason(cancelJobId, reason);
        if (activeJob?.id === cancelJobId) clearActiveJob();
        setCancelJobId(null);
      }
    },
    [cancelJobId, activeJob?.id, setJobCancelReason, clearActiveJob]
  );

  const handleAccept = useCallback(
    (jobId: string) => {
      if (user?.role === 'mechanic' && user?.id) acceptJob(jobId, user.id);
    },
    [user?.role, user?.id, acceptJob]
  );

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <ThemedText type="title">{user?.role === 'owner' ? 'My requests' : 'Jobs'}</ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          {user?.role === 'owner'
            ? 'Your help requests—a mechanic accepts and comes to you'
            : 'Accept requests from car owners; your dashboard and accepted jobs'}
        </ThemedText>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========== CAR OWNER: My requests (track & manage your help requests) ========== */}
        {user?.role === 'owner' && (
          <>
            {activeJob &&
              activeJob.status !== 'cancelled' &&
              activeJob.status !== 'completed' &&
              activeJob.ownerId === user.id && (
                <>
                  <ThemedText type="subtitle" style={styles.sectionTitle}>
                    Current request
                  </ThemedText>
                  <ThemedText style={[styles.hint, { color: colors.textSecondary }]}>
                    Track until the mechanic completes. Cancel or rate when done.
                  </ThemedText>
                  <JobStatusCard
                    job={activeJob}
                    onNavigate={() =>
                      openMaps(activeJob.location.latitude, activeJob.location.longitude)
                    }
                    onCancel={() => handleCancelPress(activeJob.id)}
                    onRate={activeJob.id ? (r) => rateJob(activeJob.id, r) : undefined}
                    onViewReceipt={() => setReceiptJob(activeJob)}
                    onOpenChat={activeJob.mechanicId ? () => router.push({ pathname: '/chat/[jobId]', params: { jobId: activeJob.id } }) : undefined}
                    onViewLiveMap={
                      activeJob.mechanicId &&
                      (activeJob.status === 'en_route' || activeJob.status === 'arrived' || activeJob.status === 'in_progress')
                        ? () => router.push({ pathname: '/map/[jobId]', params: { jobId: activeJob.id } })
                        : undefined
                    }
                  />
                </>
              )}

            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Filter your requests
            </ThemedText>
            <TextInput
              style={[styles.searchInput, { borderColor: colors.border, color: colors.text }]}
              placeholder="Search by problem, notes, mechanic..."
              placeholderTextColor="#888"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <View style={styles.filterRow}>
              {(['all', 'active', 'history'] as const).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterChip, jobFilter === f && { backgroundColor: colors.primary }]}
                  onPress={() => setJobFilter(f)}
                >
                  <ThemedText style={[styles.filterChipText, jobFilter === f && styles.filterChipTextSelected]}>
                    {f === 'all' ? 'All' : f === 'active' ? 'Active' : 'History'}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>

            <ThemedText type="subtitle" style={styles.sectionTitle}>
              {jobFilter === 'all' ? 'All requests' : jobFilter === 'active' ? 'Active requests' : 'Completed'}
            </ThemedText>
            {myJobsByFilter.length === 0 ? (
              <ThemedText style={[styles.empty, { color: colors.textSecondary }]}>
                {myJobsFiltered.length === 0
                  ? 'No requests yet. Request help from Home.'
                  : jobFilter === 'active'
                    ? 'No active requests.'
                    : jobFilter === 'history'
                      ? 'No completed requests yet.'
                      : 'No requests.'}
              </ThemedText>
            ) : (
              myJobsByFilter.map((job) => (
                <JobStatusCard
                  key={job.id}
                  job={job}
                  onNavigate={() =>
                    openMaps(job.location.latitude, job.location.longitude)
                  }
                  onCancel={job.status !== 'completed' && job.status !== 'cancelled' ? () => handleCancelPress(job.id) : undefined}
                  onRate={(r) => rateJob(job.id, r)}
                  onViewReceipt={job.status === 'completed' ? () => setReceiptJob(job) : undefined}
                  onOpenChat={job.mechanicId ? () => router.push({ pathname: '/chat/[jobId]', params: { jobId: job.id } }) : undefined}
                  onViewLiveMap={
                    job.mechanicId &&
                    (job.status === 'en_route' || job.status === 'arrived' || job.status === 'in_progress')
                      ? () => router.push({ pathname: '/map/[jobId]', params: { jobId: job.id } })
                      : undefined
                  }
                />
              ))
            )}
          </>
        )}

        {/* ========== MECHANIC: Jobs (earnings, accept requests, your jobs) ========== */}
        {user?.role === 'mechanic' && (
          <>
            <FadeInView delay={0} translateY={12}>
              <MechanicDashboard
                myJobs={myAcceptedAsMechanic}
                openRequestsCount={openRequests.length}
              />
            </FadeInView>

            {openRequests.length > 0 && (
              <>
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Available to accept
                </ThemedText>
                <TextInput
                  style={[styles.searchInput, { borderColor: colors.border, color: colors.text }]}
                  placeholder="Search requests by problem, notes..."
                  placeholderTextColor="#888"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                <ThemedText style={[styles.hint, { color: colors.textSecondary }]}>
                  Tap Accept to take the job. Emergency requests appear first.
                </ThemedText>
                {openRequests
                  .filter((job) => {
                    if (!searchQuery.trim()) return true;
                    const query = searchQuery.toLowerCase();
                    return (
                      job.customerNotes?.toLowerCase().includes(query) ||
                      job.problemType.toLowerCase().includes(query) ||
                      (job.isEmergency && 'emergency'.includes(query))
                    );
                  })
                  .sort((a, b) => {
                    if (a.isEmergency && !b.isEmergency) return -1;
                    if (!a.isEmergency && b.isEmergency) return 1;
                    return 0;
                  })
                  .map((job) => (
                    <JobStatusCard
                      key={job.id}
                      job={job}
                      onNavigate={() =>
                        openMaps(job.location.latitude, job.location.longitude)
                      }
                      onAccept={() => handleAccept(job.id)}
                      showTimeline={false}
                    />
                  ))}
              </>
            )}

            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Your jobs
            </ThemedText>
            {myAcceptedAsMechanic.length === 0 ? (
              <ThemedText style={[styles.empty, { color: colors.textSecondary }]}>
                {openRequests.length === 0
                  ? 'No open requests. Accepted jobs will appear here.'
                  : 'Accept a request above to add it here.'}
              </ThemedText>
            ) : (
              myAcceptedAsMechanic.map((job) => (
                <JobStatusCard
                  key={job.id}
                  job={job}
                  onNavigate={() =>
                    openMaps(job.location.latitude, job.location.longitude)
                  }
                  showTimeline
                  showMechanicInfo={false}
                  onOpenChat={job.ownerId ? () => router.push({ pathname: '/chat/[jobId]', params: { jobId: job.id } }) : undefined}
                  onViewLiveMap={
                    job.mechanicId &&
                    (job.status === 'en_route' || job.status === 'arrived' || job.status === 'in_progress')
                      ? () => router.push({ pathname: '/map/[jobId]', params: { jobId: job.id } })
                      : undefined
                  }
                />
              ))
            )}
          </>
        )}
      </ScrollView>

      <ReceiptModal
        job={receiptJob}
        visible={!!receiptJob}
        onClose={() => setReceiptJob(null)}
      />

      <Modal visible={!!cancelJobId} transparent animationType="fade">
        <TouchableOpacity
          style={styles.cancelModalOverlay}
          activeOpacity={1}
          onPress={() => setCancelJobId(null)}
        >
          <View style={[styles.cancelModalContent, { backgroundColor: colors.surface }]}>
            <ThemedText type="subtitle" style={styles.cancelModalTitle}>
              Why are you cancelling?
            </ThemedText>
            {CANCEL_REASONS.map(({ value, label }) => (
              <TouchableOpacity
                key={value}
                style={[styles.cancelOption, { borderColor: colors.border }]}
                onPress={() => handleCancelWithReason(value)}
              >
                <ThemedText>{label}</ThemedText>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.cancelOption} onPress={() => setCancelJobId(null)}>
              <ThemedText style={{ color: colors.textSecondary }}>Keep request</ThemedText>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
  },
  subtitle: {
    marginTop: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
  },
  hint: {
    fontSize: 14,
    marginBottom: Spacing.md,
  },
  empty: {
    marginTop: Spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  filterChipText: {
    fontSize: 14,
  },
  filterChipTextSelected: {
    color: '#fff',
  },
  cancelModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  cancelModalContent: {
    borderRadius: Radius.lg,
    padding: Spacing.xl,
  },
  cancelModalTitle: {
    marginBottom: Spacing.md,
  },
  cancelOption: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 15,
    marginBottom: Spacing.md,
  },
});
