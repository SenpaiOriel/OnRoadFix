import { useCallback, useEffect, useMemo } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Spacing } from '@/constants/theme';

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diff = (now.getTime() - d.getTime()) / 60000;
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${Math.floor(diff)} min ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)} hr ago`;
    return d.toLocaleDateString();
  } catch {
    return '';
  }
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const { notifications, markNotificationsRead } = useApp();

  // Filter notifications for current user
  const myNotifications = useMemo(() => {
    if (!user?.id) return [];
    return notifications.filter((n) => !n.targetUserId || n.targetUserId === user.id);
  }, [notifications, user?.id]);

  useEffect(() => {
    markNotificationsRead();
  }, [markNotificationsRead]);

  const renderItem = useCallback(
    ({ item }: { item: (typeof myNotifications)[0] }) => (
      <View style={[styles.item, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <ThemedText type="defaultSemiBold" style={styles.itemTitle}>
          {item.title}
        </ThemedText>
        <ThemedText style={[styles.itemBody, { color: colors.textSecondary }]}>
          {item.body}
        </ThemedText>
        <ThemedText style={[styles.itemTime, { color: colors.textSecondary }]}>
          {formatTime(item.createdAt)}
        </ThemedText>
      </View>
    ),
    [colors, myNotifications]
  );

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <ThemedText type="title">Notifications</ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          {user?.role === 'owner'
            ? 'Updates about your requests and mechanic status'
            : 'New requests, job confirmations, and status updates'}
        </ThemedText>
      </View>
      {myNotifications.length === 0 ? (
        <View style={styles.empty}>
          <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
            {user?.role === 'owner'
              ? "No notifications yet. You'll see updates when mechanics accept or update your job."
              : "No notifications yet. You'll see alerts when car owners send requests or when you update job status."}
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={myNotifications}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  list: {
    padding: Spacing.xl,
  },
  item: {
    padding: Spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  itemTitle: {
    marginBottom: 4,
  },
  itemBody: {
    fontSize: 14,
    marginBottom: 4,
  },
  itemTime: {
    fontSize: 12,
  },
  empty: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
});
