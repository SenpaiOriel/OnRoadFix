import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeInView, PressableScale } from '@/components/animations';
import { JobStatusCard } from '@/components/JobStatusCard';
import { MechanicCard } from '@/components/MechanicCard';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VEHICLE_TYPE_LABELS } from '@/constants/vehicle';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/hooks/useLocation';
import {
  type ProblemType,
  formatPrice,
  estimatePrice,
  PROBLEM_LABELS,
} from '@/lib/pricing';
import { CAMARINES_SUR_LABEL } from '@/lib/camarinesSur';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Radius, Spacing } from '@/constants/theme';
import { PAYMENT_LABELS, PAYMENT_METHODS } from '@/constants/payment';
import { EMERGENCY_LABEL } from '@/constants/emergency';
import type { PaymentMethod } from '@/types';

const PROBLEM_TYPES: ProblemType[] = [
  'flat_tire',
  'battery',
  'out_of_fuel',
  'lockout',
  'general_breakdown',
  'other',
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const { location, loading: locLoading } = useLocation();
  const router = useRouter();
  const {
    setUserLocation,
    userLocation,
    nearestMechanics,
    requestHelp,
    activeJob,
    isWithinScope,
    ownerDefaultPayment,
    openRequests,
    mechanicAvailable,
    allJobs,
  } = useApp();
  const [selectedProblem, setSelectedProblem] = useState<ProblemType | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(ownerDefaultPayment);
  const [customerNotes, setCustomerNotes] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const isOwner = user?.role === 'owner';
  const isMechanic = user?.role === 'mechanic';
  const myCompletedJobs =
    isMechanic && user?.id
      ? allJobs.filter((j) => j.mechanicId === user.id && j.status === 'completed')
      : [];
  const totalEarnings = myCompletedJobs.reduce((s, j) => s + j.estimatedPrice, 0);
  const vehicleLabel =
    user?.role === 'owner' && user.vehicleType && user.vehicleModel
      ? `${VEHICLE_TYPE_LABELS[user.vehicleType]} · ${user.vehicleModel}`
      : null;

  useEffect(() => {
    if (location) setUserLocation(location);
  }, [location, setUserLocation]);

  useEffect(() => {
    if (isOwner) setPaymentMethod(ownerDefaultPayment);
  }, [isOwner, ownerDefaultPayment]);

  const nearest = nearestMechanics.filter((m) => m.isAvailable);
  const estimatedPrice = selectedProblem && nearest[0]
    ? estimatePrice({
        distanceKm: nearest[0].distanceKm,
        problemType: selectedProblem,
        isNight: false,
        isEmergency: false,
      })
    : null;

  const canRequest = isOwner && isWithinScope && nearest.length > 0;

  const onRequestHelp = useCallback(() => {
    if (!selectedProblem || !canRequest) return;
    setRequesting(true);
    requestHelp(selectedProblem, paymentMethod, customerNotes || undefined, isEmergency);
    setRequesting(false);
    setCustomerNotes('');
    setIsEmergency(false);
  }, [selectedProblem, paymentMethod, customerNotes, isEmergency, canRequest, requestHelp]);

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <FadeInView delay={0} duration={500}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <ThemedText type="title">On Road Fix</ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
            {isOwner
              ? 'Request a mechanic—we match you with available mechanics near your location'
              : 'Accept jobs from car owners in ' + CAMARINES_SUR_LABEL}
          </ThemedText>
          <View style={styles.userInfo}>
            <ThemedText style={styles.userName}>{user?.name}</ThemedText>
            <ThemedText style={[styles.userRole, { color: colors.textSecondary }]}>
              {user?.role === 'owner' ? 'Car owner' : 'Mechanic'}
              {vehicleLabel ? ` · ${vehicleLabel}` : ''}
            </ThemedText>
          </View>
        </View>
      </FadeInView>

      {isOwner && !isWithinScope && (
        <View style={[styles.scopeWarning, { backgroundColor: colors.accent + '26' }]}>
          <ThemedText style={styles.scopeWarningText}>
            You're outside {CAMARINES_SUR_LABEL}. Service is available only within the province.
          </ThemedText>
        </View>
      )}

      {isMechanic && !isWithinScope && (
        <View style={[styles.scopeWarning, { backgroundColor: colors.accent + '26' }]}>
          <ThemedText style={styles.scopeWarningText}>
            You're outside {CAMARINES_SUR_LABEL}. Turn on availability in Profile when you're in the area to receive requests.
          </ThemedText>
        </View>
      )}

      {/* Mechanic Home: dedicated dashboard (no request form, no mechanic list) */}
      {isMechanic && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          <FadeInView delay={80} translateY={12}>
            <View style={[styles.mechanicCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <ThemedText type="subtitle" style={styles.mechanicCardTitle}>
                Your overview
              </ThemedText>
              <View style={styles.mechanicStatsRow}>
                <View style={styles.mechanicStat}>
                  <ThemedText style={[styles.mechanicStatValue, { color: colors.primary }]}>
                    {openRequests.length}
                  </ThemedText>
                  <ThemedText style={[styles.mechanicStatLabel, { color: colors.textSecondary }]}>
                    Open requests
                  </ThemedText>
                </View>
                <View style={[styles.mechanicStatDivider, { backgroundColor: colors.border }]} />
                <View style={styles.mechanicStat}>
                  <ThemedText style={[styles.mechanicStatValue, { color: colors.primary }]}>
                    {formatPrice(totalEarnings)}
                  </ThemedText>
                  <ThemedText style={[styles.mechanicStatLabel, { color: colors.textSecondary }]}>
                    Total earnings
                  </ThemedText>
                </View>
              </View>
              <ThemedText style={[styles.mechanicHint, { color: colors.textSecondary }]}>
                {mechanicAvailable
                  ? 'You’re visible to car owners. Accept jobs in the Jobs tab.'
                  : 'Turn on “Available for jobs” in Profile to receive requests.'}
              </ThemedText>
            </View>
          </FadeInView>

          <TouchableOpacity
            style={[styles.mechanicCta, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/(tabs)/explore')}
          >
            <ThemedText style={styles.mechanicCtaText}>
              {openRequests.length > 0 ? 'View & accept requests' : 'Go to Jobs'}
            </ThemedText>
          </TouchableOpacity>

          <FadeInView delay={120} translateY={10}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Service area
            </ThemedText>
            <ThemedText style={[styles.hint, { color: colors.textSecondary }]}>
              You receive requests only from car owners within {CAMARINES_SUR_LABEL}. Payment: PayMaya, GCash or Cash.
            </ThemedText>
          </FadeInView>
        </ScrollView>
      )}

      {/* Car owner: active job or request-help flow */}
      {isOwner && activeJob && activeJob.status !== 'completed' && activeJob.status !== 'cancelled' ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Request sent
          </ThemedText>
          <ThemedText style={styles.hint}>
            Closest mechanic notified (first-come-first-serve). Track status in My Jobs.
          </ThemedText>
          <JobStatusCard job={activeJob} />
        </ScrollView>
      ) : isOwner ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          {locLoading ? (
            <ActivityIndicator size="large" style={styles.loader} />
          ) : (
            <>
              <>
                <FadeInView delay={80} translateY={16}>
                    <ThemedText type="subtitle" style={styles.sectionTitle}>
                      What do you need?
                    </ThemedText>
                    <View style={styles.problemGrid}>
                      {PROBLEM_TYPES.map((p, i) => (
                        <FadeInView key={p} delay={120 + i * 50} translateY={12}>
                          <PressableScale
                            style={[
                              styles.problemChip,
                              selectedProblem === p && [styles.problemChipSelected, { backgroundColor: colors.primary }],
                            ]}
                            onPress={() => setSelectedProblem(p)}
                          >
                            <ThemedText
                              style={[
                                styles.problemChipText,
                                selectedProblem === p && styles.problemChipTextSelected,
                              ]}
                            >
                              {PROBLEM_LABELS[p]}
                            </ThemedText>
                          </PressableScale>
                        </FadeInView>
                      ))}
                    </View>
                  </FadeInView>

                  {selectedProblem && (
                    <FadeInView delay={100} translateY={10}>
                      {estimatedPrice != null && (
                        <ThemedText style={styles.estimate}>
                          Est. {formatPrice(estimatedPrice)} · Fair, transparent pricing
                        </ThemedText>
                      )}
                      <ThemedText style={[styles.paymentLabel, { color: colors.textSecondary }]}>
                        {selectedProblem === 'other'
                          ? 'Describe the issue (required for “Other”)'
                          : 'Notes for mechanic (optional)'}
                      </ThemedText>
                      <TextInput
                        style={[styles.notesInput, { borderColor: colors.border }]}
                        placeholder={
                          selectedProblem === 'other'
                            ? 'e.g. Engine makes a loud noise when starting, strange smell, etc.'
                            : 'e.g. Near the red gate, white sedan'
                        }
                        placeholderTextColor="#888"
                        value={customerNotes}
                        onChangeText={setCustomerNotes}
                        multiline
                        numberOfLines={2}
                        editable={!requesting}
                      />
                      <View style={styles.emergencyRow}>
                        <PressableScale
                          style={[
                            styles.emergencyChip,
                            { borderColor: colors.border },
                            isEmergency && { backgroundColor: colors.error, borderColor: colors.error },
                          ]}
                          onPress={() => setIsEmergency(!isEmergency)}
                        >
                          <ThemedText style={[styles.emergencyText, isEmergency && { color: '#fff' }]}>
                            {EMERGENCY_LABEL}
                          </ThemedText>
                        </PressableScale>
                        {isEmergency && (
                          <ThemedText style={[styles.emergencyHint, { color: colors.textSecondary }]}>
                            Urgent requests get priority
                          </ThemedText>
                        )}
                      </View>
                      <ThemedText style={[styles.paymentLabel, { color: colors.textSecondary }]}>Payment method</ThemedText>
                      <View style={styles.paymentRow}>
                        {PAYMENT_METHODS.map((pm) => (
                          <PressableScale
                            key={pm}
                            style={[
                              styles.paymentChip,
                              paymentMethod === pm && [styles.paymentChipSelected, { backgroundColor: colors.primary }],
                            ]}
                            onPress={() => setPaymentMethod(pm)}
                          >
                            <ThemedText
                              style={[
                                styles.paymentChipText,
                                paymentMethod === pm && styles.paymentChipTextSelected,
                              ]}
                            >
                              {PAYMENT_LABELS[pm]}
                            </ThemedText>
                          </PressableScale>
                        ))}
                      </View>
                      <PressableScale
                        style={[styles.requestButton, { backgroundColor: colors.primary }, !canRequest && styles.requestButtonDisabled]}
                        onPress={onRequestHelp}
                        disabled={requesting || !canRequest}
                      >
                        <ThemedText style={styles.requestButtonText}>
                          {requesting
                            ? 'Sending...'
                            : !isWithinScope
                              ? `Outside ${CAMARINES_SUR_LABEL}`
                              : nearest.length === 0
                                ? 'No mechanics available'
                                : 'Request help'}
                        </ThemedText>
                      </PressableScale>
                    </FadeInView>
                  )}
              </>

              <FadeInView delay={200} translateY={12}>
                <View style={[styles.trustNote, { backgroundColor: colors.successLight }]}>
                  <ThemedText style={[styles.trustText, { color: colors.text }]}>
                    ✓ Quote before you book · ✓ Pay by PayMaya, GCash or Cash · ✓ Service at your location
                  </ThemedText>
                </View>
              </FadeInView>

              <FadeInView delay={260} translateY={12}>
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Available mechanics near you
                </ThemedText>
                <ThemedText style={[styles.hint, { color: colors.textSecondary }]}>
                  In {CAMARINES_SUR_LABEL}, sorted by distance. When you request help, the nearest available mechanic can accept.
                </ThemedText>
              </FadeInView>
              {nearest.slice(0, 5).map((m, i) => (
                <FadeInView key={m.id} delay={300 + i * 70} translateY={14}>
                  <MechanicCard mechanic={m} showDistance />
                </FadeInView>
              ))}
            </>
          )}
        </ScrollView>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  subtitle: {
    marginTop: 4,
    opacity: 0.8,
  },
  userInfo: {
    marginTop: 12,
  },
  userName: {
    fontWeight: '600',
    fontSize: 15,
  },
  userRole: {
    fontSize: 13,
    opacity: 0.8,
    marginTop: 2,
  },
  scopeWarning: {
    marginHorizontal: 20,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
  },
  scopeWarningText: {
    fontSize: 14,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  hint: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 16,
  },
  problemGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  problemChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  problemChipSelected: {},
  problemChipText: {
    fontSize: 14,
  },
  problemChipTextSelected: {
    color: '#fff',
  },
  estimate: {
    marginBottom: 12,
    fontWeight: '600',
  },
  paymentLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    minHeight: 56,
    marginBottom: 16,
    color: '#111',
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  paymentChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  paymentChipSelected: {},
  paymentChipText: {
    fontSize: 14,
  },
  paymentChipTextSelected: {
    color: '#fff',
  },
  trustNote: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  trustText: {
    fontSize: 13,
    opacity: 0.9,
  },
  requestButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 28,
  },
  requestButtonDisabled: {
    opacity: 0.6,
  },
  requestButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emergencyRow: {
    marginBottom: 16,
  },
  emergencyChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  emergencyText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emergencyHint: {
    fontSize: 12,
    marginTop: 4,
  },
  loader: {
    marginVertical: 40,
  },
  mechanicCard: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  mechanicCardTitle: {
    marginBottom: Spacing.md,
  },
  mechanicStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  mechanicStat: {
    flex: 1,
    alignItems: 'center',
  },
  mechanicStatValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  mechanicStatLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  mechanicStatDivider: {
    width: 1,
    height: 28,
  },
  mechanicHint: {
    fontSize: 13,
  },
  mechanicCta: {
    padding: Spacing.lg,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  mechanicCtaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
