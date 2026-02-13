import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VEHICLE_TYPE_LABELS, VEHICLE_TYPES } from '@/constants/vehicle';
import { useAuth } from '@/context/AuthContext';
import type { VehicleType } from '@/types';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Radius, Spacing } from '@/constants/theme';

export default function ProfileEditScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [vehicleType, setVehicleType] = useState<VehicleType>(user?.vehicleType ?? 'sedan');
  const [vehicleModel, setVehicleModel] = useState(user?.vehicleModel ?? '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setVehicleType(user.vehicleType ?? 'sedan');
      setVehicleModel(user.vehicleModel ?? '');
    }
  }, [user?.id]);

  const onSave = useCallback(async () => {
    if (!user) return;
    setError('');
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (user.role === 'owner' && !vehicleModel.trim()) {
      setError('Vehicle model is required for car owners');
      return;
    }
    setLoading(true);
    const result = await updateProfile({
      name: name.trim(),
      ...(user.role === 'owner' && { vehicleType, vehicleModel: vehicleModel.trim() }),
    });
    setLoading(false);
    if (result.success) {
      router.back();
    } else {
      setError(result.error ?? 'Update failed');
    }
  }, [user, name, vehicleType, vehicleModel, updateProfile, router]);

  if (!user) return null;

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backRow}>
          <ThemedText style={{ color: colors.primary, fontSize: 16 }}>Cancel</ThemedText>
        </TouchableOpacity>
        <ThemedText type="title">Edit profile</ThemedText>
        <TouchableOpacity onPress={onSave} disabled={loading} style={styles.backRow}>
          {loading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <ThemedText style={[styles.saveText, { color: colors.primary }]}>Save</ThemedText>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {error ? (
            <ThemedText style={[styles.error, { color: colors.error }]}>{error}</ThemedText>
          ) : null}

          <ThemedText style={[styles.label, { color: colors.textSecondary }]}>Name</ThemedText>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text }]}
            placeholder="Your name"
            placeholderTextColor="#888"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            editable={!loading}
          />

          {user.role === 'owner' && (
            <>
              <ThemedText style={[styles.label, { color: colors.textSecondary }]}>Vehicle type</ThemedText>
              <View style={styles.chipRow}>
                {VEHICLE_TYPES.map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.chip,
                      { borderColor: colors.border },
                      vehicleType === t && { backgroundColor: colors.primary },
                    ]}
                    onPress={() => setVehicleType(t)}
                    disabled={loading}
                  >
                    <ThemedText style={vehicleType === t ? styles.chipTextSelected : undefined}>
                      {VEHICLE_TYPE_LABELS[t]}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
              <ThemedText style={[styles.label, { color: colors.textSecondary }]}>Vehicle model</ThemedText>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                placeholder="e.g. Toyota Vios"
                placeholderTextColor="#888"
                value={vehicleModel}
                onChangeText={setVehicleModel}
                editable={!loading}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  backRow: {
    minWidth: 70,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
  },
  keyboard: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.xl,
  },
  error: {
    marginBottom: Spacing.md,
    fontSize: 14,
  },
  label: {
    fontSize: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
    marginBottom: Spacing.lg,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipTextSelected: {
    color: '#fff',
  },
});
