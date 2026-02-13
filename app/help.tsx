import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/context/AuthContext';
import { CAMARINES_SUR_LABEL } from '@/lib/camarinesSur';
import { Colors, Radius, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HelpScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const router = useRouter();

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ThemedText style={{ color: colors.primary, fontSize: 16 }}>← Back</ThemedText>
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>Help Center</ThemedText>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.md]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            How to request help
          </ThemedText>
          <ThemedText style={[styles.text, { color: colors.textSecondary }]}>
            {user?.role === 'owner'
              ? 'Go to Home, select your problem type, add notes, choose payment method, and tap "Request help". The nearest available mechanic will be notified.'
              : 'Car owners request help from Home. When you\'re available (toggle in Profile), you\'ll see requests in the Jobs tab. Tap "Accept" to take a job.'}
          </ThemedText>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.md]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Payment methods
          </ThemedText>
          <ThemedText style={[styles.text, { color: colors.textSecondary }]}>
            We accept PayMaya, GCash, and Cash. Payment is made after the mechanic completes the service.
          </ThemedText>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.md]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Service area
          </ThemedText>
          <ThemedText style={[styles.text, { color: colors.textSecondary }]}>
            Currently available only in {CAMARINES_SUR_LABEL}. Make sure your location is enabled.
          </ThemedText>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.md]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Emergency requests
          </ThemedText>
          <ThemedText style={[styles.text, { color: colors.textSecondary }]}>
            {user?.role === 'owner'
              ? 'Mark your request as Emergency for urgent situations. Mechanics prioritize these requests.'
              : 'Emergency requests appear first in your available jobs list. Accept them quickly to help car owners in urgent need.'}
          </ThemedText>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.md]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Live map tracking
          </ThemedText>
          <ThemedText style={[styles.text, { color: colors.textSecondary }]}>
            {user?.role === 'owner'
              ? 'Once a mechanic accepts your request and is en route, you can view the live map to see their location in real-time.'
              : 'When you accept a job and update your status to "En route", car owners can see your live location on the map.'}
          </ThemedText>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.md]}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Chat with mechanic/customer
          </ThemedText>
          <ThemedText style={[styles.text, { color: colors.textSecondary }]}>
            Once a mechanic accepts your request, you can chat directly in the app to coordinate details, share updates, or ask questions.
          </ThemedText>
        </View>
      </ScrollView>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
  },
});
