import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeInView } from '@/components/animations';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PAYMENT_LABELS, PAYMENT_METHODS } from '@/constants/payment';
import { VEHICLE_TYPE_LABELS } from '@/constants/vehicle';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { CAMARINES_SUR_LABEL } from '@/lib/camarinesSur';
import { formatPrice } from '@/lib/pricing';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Radius, Shadows, Spacing } from '@/constants/theme';
import type { PaymentMethod } from '@/types';

const APP_VERSION = '1.0.0';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user, logout } = useAuth();
  const {
    mechanicAvailable,
    setMechanicAvailable,
    ownerDefaultPayment,
    setOwnerDefaultPayment,
    myJobs,
    allJobs,
  } = useApp();
  const router = useRouter();
  const [pushNotificationsEnabled, setPushNotificationsEnabled] = useState(true);

  const completedAsMechanic =
    user?.role === 'mechanic'
      ? allJobs.filter((j) => j.mechanicId === user?.id && j.status === 'completed')
      : [];
  const totalEarnings = completedAsMechanic.reduce((s, j) => s + j.estimatedPrice, 0);

  const onLogout = useCallback(async () => {
    await logout();
    router.replace('/(auth)/login');
  }, [logout, router]);

  if (!user) return null;

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <ThemedText type="title">
          {user.role === 'owner' ? 'Car owner profile' : 'Mechanic profile'}
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          {user.role === 'owner'
            ? 'Your account and vehicle · Request help from Home'
            : 'Your account · Turn on to receive and accept requests from car owners'}
        </ThemedText>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <FadeInView delay={0} duration={450}>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.lg]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <ThemedText style={styles.avatarText}>{user.name.charAt(0)}</ThemedText>
          </View>
          <ThemedText type="subtitle" style={styles.name}>
            {user.name}
          </ThemedText>
          <ThemedText style={[styles.email, { color: colors.textSecondary }]}>
            {user.email}
          </ThemedText>
          <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
            <ThemedText style={[styles.badgeText, { color: colors.primary }]}>
              {user.role === 'owner' ? 'Car owner' : 'Mechanic'}
            </ThemedText>
          </View>
          {user.role === 'owner' && user.vehicleType && user.vehicleModel && (
            <View style={[styles.vehicleRow, { borderTopColor: colors.border }]}>
              <ThemedText style={[styles.vehicleLabel, { color: colors.textSecondary }]}>
                Vehicle (used when you request help)
              </ThemedText>
              <ThemedText style={styles.vehicleValue}>
                {VEHICLE_TYPE_LABELS[user.vehicleType]} · {user.vehicleModel}
              </ThemedText>
            </View>
          )}
          {user.role === 'mechanic' && (
            <View style={[styles.availabilityRow, { borderTopColor: colors.border }]}>
              <View>
                <ThemedText style={styles.availabilityLabel}>Available for jobs</ThemedText>
                <ThemedText style={[styles.availabilityHint, { color: colors.textSecondary }]}>
                  When on, car owners near you can send requests; you accept in the Jobs tab.
                </ThemedText>
              </View>
              <Switch
                value={mechanicAvailable}
                onValueChange={setMechanicAvailable}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
          )}
          </View>
        </FadeInView>

        <TouchableOpacity
          style={[styles.menuButton, { borderColor: colors.border }]}
          onPress={() => router.push('/profile-edit')}
        >
          <ThemedText style={styles.menuButtonLabel}>Edit profile</ThemedText>
          <ThemedText style={[styles.menuButtonHint, { color: colors.textSecondary }]}>
            Name{user.role === 'owner' ? ', vehicle' : ''}
          </ThemedText>
        </TouchableOpacity>

        {/* Car owner only: default payment & my requests */}
        {user.role === 'owner' && (
          <View style={[styles.section, { borderColor: colors.border }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>When you need help</ThemedText>
            <View style={[styles.row, { borderBottomColor: colors.border }]}>
              <ThemedText style={styles.rowLabel}>Default payment method</ThemedText>
            </View>
            <View style={styles.paymentChipRow}>
              {PAYMENT_METHODS.map((pm) => (
                <TouchableOpacity
                  key={pm}
                  style={[
                    styles.paymentChip,
                    { borderColor: colors.border },
                    ownerDefaultPayment === pm && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setOwnerDefaultPayment(pm)}
                >
                  <ThemedText
                    style={[
                      styles.paymentChipText,
                      ownerDefaultPayment === pm && styles.paymentChipTextSelected,
                    ]}
                  >
                    {PAYMENT_LABELS[pm]}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
            <ThemedText style={[styles.rowHint, { color: colors.textSecondary }]}>
              Pre-selected when you request help on Home
            </ThemedText>
            <TouchableOpacity
              style={[styles.row, styles.rowNoBorder, { borderTopColor: colors.border }]}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <ThemedText style={styles.rowLabel}>View my requests</ThemedText>
              <ThemedText style={{ color: colors.primary }}>Jobs tab</ThemedText>
            </TouchableOpacity>
          </View>
        )}

        {/* Mechanic only: service area, earnings, payment accepted */}
        {user.role === 'mechanic' && (
          <View style={[styles.section, { borderColor: colors.border }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Your service</ThemedText>
            <View style={[styles.row, { borderBottomColor: colors.border }]}>
              <ThemedText style={styles.rowLabel}>Service area</ThemedText>
              <ThemedText style={{ color: colors.textSecondary }}>{CAMARINES_SUR_LABEL}</ThemedText>
            </View>
            <TouchableOpacity
              style={[styles.row, { borderBottomColor: colors.border }]}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <ThemedText style={styles.rowLabel}>View earnings & jobs</ThemedText>
              <ThemedText style={{ color: colors.primary }}>
                {completedAsMechanic.length} completed · {formatPrice(totalEarnings)}
              </ThemedText>
            </TouchableOpacity>
            <View style={[styles.row, styles.rowNoBorder, { borderBottomWidth: 0 }]}>
              <ThemedText style={styles.rowLabel}>Payment methods accepted</ThemedText>
              <ThemedText style={{ color: colors.textSecondary }}>PayMaya, GCash & Cash</ThemedText>
            </View>
          </View>
        )}

        <View style={[styles.section, { borderColor: colors.border }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Preferences</ThemedText>
          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <ThemedText style={styles.rowLabel}>Push notifications</ThemedText>
            <Switch
              value={pushNotificationsEnabled}
              onValueChange={setPushNotificationsEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={[styles.section, { borderColor: colors.border }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>More</ThemedText>
          <TouchableOpacity
            style={[styles.menuRow, { borderBottomColor: colors.border }]}
            onPress={() => router.push('/settings')}
          >
            <View style={styles.menuRowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
                <IconSymbol name="gearshape.fill" size={24} color={colors.primary} />
              </View>
              <ThemedText style={styles.menuRowLabel}>Settings</ThemedText>
            </View>
            <ThemedText style={{ color: colors.textSecondary }}>→</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.menuRow, styles.rowNoBorder, { borderBottomWidth: 0 }]}
            onPress={() => router.push('/help')}
          >
            <View style={styles.menuRowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
                <IconSymbol name="questionmark.circle.fill" size={24} color={colors.primary} />
              </View>
              <ThemedText style={styles.menuRowLabel}>Help Center</ThemedText>
            </View>
            <ThemedText style={{ color: colors.textSecondary }}>→</ThemedText>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { borderColor: colors.border }]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>About</ThemedText>
          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <ThemedText style={styles.rowLabel}>Version</ThemedText>
            <ThemedText style={{ color: colors.textSecondary }}>{APP_VERSION}</ThemedText>
          </View>
          <TouchableOpacity
            style={[styles.row, { borderBottomColor: colors.border }]}
            onPress={() => Linking.openURL('https://onroadfix.app/terms').catch(() => {})}
          >
            <ThemedText style={styles.rowLabel}>Terms of Service</ThemedText>
            <ThemedText style={{ color: colors.primary }}>View</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.row, { borderBottomColor: colors.border }]}
            onPress={() => Linking.openURL('https://onroadfix.app/privacy').catch(() => {})}
          >
            <ThemedText style={styles.rowLabel}>Privacy Policy</ThemedText>
            <ThemedText style={{ color: colors.primary }}>View</ThemedText>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.logoutButton, { borderColor: colors.border }]}
          onPress={onLogout}
        >
          <ThemedText style={[styles.logoutText, { color: colors.error }]}>
            Log out
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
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
    fontSize: 14,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.xl,
  },
  card: {
    padding: Spacing.xxl,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '600',
  },
  name: {
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    marginBottom: Spacing.md,
  },
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    marginBottom: Spacing.lg,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  vehicleRow: {
    width: '100%',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  vehicleLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  vehicleValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  availabilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingTop: Spacing.md,
    marginTop: Spacing.md,
    borderTopWidth: 1,
  },
  availabilityLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  availabilityHint: {
    fontSize: 12,
    marginTop: 4,
    maxWidth: 200,
  },
  menuButton: {
    marginTop: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  menuButtonHint: {
    fontSize: 13,
  },
  section: {
    marginTop: Spacing.xl,
    borderRadius: Radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionTitle: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  rowLabel: {
    fontSize: 15,
  },
  rowHint: {
    fontSize: 12,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  rowNoBorder: {
    borderBottomWidth: 0,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  menuRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuRowLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  paymentChipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  paymentChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  paymentChipText: {
    fontSize: 14,
  },
  paymentChipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  logoutButton: {
    marginTop: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
