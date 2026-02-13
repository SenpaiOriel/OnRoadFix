import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VEHICLE_TYPE_LABELS, VEHICLE_TYPES } from '@/constants/vehicle';
import { useAuth } from '@/context/AuthContext';
import type { UserRole, VehicleType } from '@/types';
import { CAMARINES_SUR_LABEL } from '@/lib/camarinesSur';
import { Colors, Radius, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { FadeInView, PressableScale } from '@/components/animations';

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { register } = useAuth();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('owner');
  const [vehicleType, setVehicleType] = useState<VehicleType>('sedan');
  const [vehicleModel, setVehicleModel] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onRegister = useCallback(async () => {
    setError('');
    if (!name.trim() || !email.trim() || !password) {
      setError('Fill in name, email, and password');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (role === 'owner' && !vehicleModel.trim()) {
      setError('Enter your vehicle model');
      return;
    }
    setLoading(true);
    const result = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      ...(role === 'owner' && { vehicleType, vehicleModel: vehicleModel.trim() }),
    });
    setLoading(false);
    if (result.success) {
      router.replace('/(tabs)');
    } else {
      setError(result.error ?? 'Registration failed');
    }
  }, [name, email, password, role, vehicleType, vehicleModel, register, router]);

  return (
    <ThemedView
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: colors.background,
        },
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xl }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <FadeInView delay={0} translateY={30}>
            <View style={styles.logoContainer}>
              <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
                <ThemedText style={styles.logoIcon}>🔧</ThemedText>
              </View>
              <ThemedText type="title" style={styles.title}>
                Create your account
              </ThemedText>
              <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                On Road Fix · {CAMARINES_SUR_LABEL}
              </ThemedText>
            </View>
          </FadeInView>

          <FadeInView delay={150} translateY={20}>
            <View
              style={[
                styles.formCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                Shadows.lg,
              ]}
            >
              <FadeInView delay={220} translateY={10}>
                <ThemedText style={styles.label}>Name</ThemedText>
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                  placeholder="Full name"
                  placeholderTextColor="#888"
                  value={name}
                  onChangeText={setName}
                  editable={!loading}
                />
              </FadeInView>

              <FadeInView delay={260} translateY={10}>
                <ThemedText style={styles.label}>Email</ThemedText>
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                  placeholder="your@email.com"
                  placeholderTextColor="#888"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  editable={!loading}
                />
              </FadeInView>

              <FadeInView delay={300} translateY={10}>
                <ThemedText style={styles.label}>Password (min 6)</ThemedText>
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                  placeholder="••••••••"
                  placeholderTextColor="#888"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  editable={!loading}
                />
              </FadeInView>

              <FadeInView delay={340} translateY={10}>
                <ThemedText style={styles.label}>I am a</ThemedText>
                <View style={styles.roleRow}>
                  <PressableScale
                    style={[
                      styles.roleChip,
                      { borderColor: colors.border },
                      role === 'owner' && [
                        styles.roleChipSelected,
                        { backgroundColor: colors.primary, borderColor: colors.primary },
                      ],
                    ]}
                    onPress={() => setRole('owner')}
                    disabled={loading}
                  >
                    <ThemedText style={[styles.roleChipText, role === 'owner' && styles.roleChipTextSelected]}>
                      Car owner
                    </ThemedText>
                  </PressableScale>
                  <PressableScale
                    style={[
                      styles.roleChip,
                      { borderColor: colors.border },
                      role === 'mechanic' && [
                        styles.roleChipSelected,
                        { backgroundColor: colors.primary, borderColor: colors.primary },
                      ],
                    ]}
                    onPress={() => setRole('mechanic')}
                    disabled={loading}
                  >
                    <ThemedText style={[styles.roleChipText, role === 'mechanic' && styles.roleChipTextSelected]}>
                      Mechanic
                    </ThemedText>
                  </PressableScale>
                </View>
              </FadeInView>

              {role === 'owner' && (
                <FadeInView delay={380} translateY={10}>
                  <>
                    <ThemedText style={styles.label}>Vehicle type</ThemedText>
                    <View style={styles.chipRow}>
                      {VEHICLE_TYPES.map((t) => (
                        <PressableScale
                          key={t}
                          style={[
                            styles.chip,
                            vehicleType === t && [
                              styles.chipSelected,
                              { backgroundColor: colors.primary },
                            ],
                          ]}
                          onPress={() => setVehicleType(t)}
                          disabled={loading}
                        >
                          <ThemedText style={[styles.chipText, vehicleType === t && styles.chipTextSelected]}>
                            {VEHICLE_TYPE_LABELS[t]}
                          </ThemedText>
                        </PressableScale>
                      ))}
                    </View>
                    <ThemedText style={styles.label}>Vehicle model</ThemedText>
                    <TextInput
                      style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                      placeholder="e.g. Toyota Vios 2020"
                      placeholderTextColor="#888"
                      value={vehicleModel}
                      onChangeText={setVehicleModel}
                      editable={!loading}
                    />
                  </>
                </FadeInView>
              )}

              {error ? (
                <FadeInView delay={0} translateY={0}>
                  <ThemedText style={[styles.error, { color: colors.error }]}>{error}</ThemedText>
                </FadeInView>
              ) : null}

              <FadeInView delay={420} translateY={10}>
                <PressableScale
                  style={[
                    styles.button,
                    { backgroundColor: colors.primary },
                    loading && styles.buttonDisabled,
                  ]}
                  onPress={onRegister}
                  disabled={loading}
                >
                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator color="#fff" size="small" />
                      <ThemedText style={[styles.buttonText, styles.loadingText]}>
                        Creating account...
                      </ThemedText>
                    </View>
                  ) : (
                    <ThemedText style={styles.buttonText}>Create account</ThemedText>
                  )}
                </PressableScale>
              </FadeInView>
            </View>
          </FadeInView>

          <FadeInView delay={460} translateY={10}>
            <PressableScale
              style={styles.link}
              onPress={() => router.back()}
              disabled={loading}
            >
              <ThemedText style={[styles.linkText, { color: colors.primary }]}>
                Already have an account? Log in
              </ThemedText>
            </PressableScale>
          </FadeInView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboard: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logoIcon: {
    fontSize: 40,
    lineHeight: 48,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  formCard: {
    marginTop: Spacing.xl,
    padding: Spacing.xl,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    marginBottom: Spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 15,
    marginBottom: Spacing.md,
  },
  roleRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  roleChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  roleChipSelected: {},
  roleChipText: {
    fontSize: 15,
  },
  roleChipTextSelected: {
    color: '#fff',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  chipSelected: {},
  chipText: {
    fontSize: 13,
  },
  chipTextSelected: {
    color: '#fff',
  },
  error: {
    marginBottom: Spacing.sm,
    fontSize: 13,
  },
  button: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  loadingText: {
    marginLeft: Spacing.xs,
  },
  link: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 15,
  },
});

