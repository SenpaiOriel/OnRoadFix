import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import type { JobStatus } from '@/types';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const springConfig = { damping: 12, stiffness: 200 };

const STEPS: JobStatus[] = [
  'requested',
  'accepted',
  'en_route',
  'arrived',
  'in_progress',
  'completed',
];

const STEP_LABELS: Record<JobStatus, string> = {
  requested: 'Requested',
  accepted: 'Accepted',
  en_route: 'En route',
  arrived: 'Arrived',
  in_progress: 'In progress',
  completed: 'Done',
  cancelled: 'Cancelled',
};

export function StatusTimeline({ status }: { status: JobStatus }) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const currentIndex = STEPS.indexOf(status);
  const isCancelled = status === 'cancelled';

  if (isCancelled) {
    return (
      <View style={styles.wrapper}>
        <ThemedText style={styles.cancelled}>Request cancelled</ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {STEPS.map((step, i) => {
        const isDone = i <= currentIndex;
        const isCurrent = i === currentIndex;
        return (
          <TimelineStepRow
            key={step}
            step={step}
            stepLabel={STEP_LABELS[step]}
            isDone={isDone}
            isCurrent={isCurrent}
            isLast={i === STEPS.length - 1}
            colorPrimary={colors.primary}
            colorBorder={colors.border}
          />
        );
      })}
    </View>
  );
}

function TimelineStepRow({
  step,
  stepLabel,
  isDone,
  isCurrent,
  isLast,
  colorPrimary,
  colorBorder,
}: {
  step: string;
  stepLabel: string;
  isDone: boolean;
  isCurrent: boolean;
  isLast: boolean;
  colorPrimary: string;
  colorBorder: string;
}) {
  const scale = useSharedValue(isDone ? 1 : 0.6);
  const opacity = useSharedValue(isDone ? 1 : 0.6);

  useEffect(() => {
    if (isDone) {
      scale.value = withSequence(
        withSpring(1.2, springConfig),
        withSpring(1, springConfig)
      );
      opacity.value = 1;
    } else {
      scale.value = 0.6;
      opacity.value = 0.6;
    }
  }, [isDone, scale, opacity]);

  const dotAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.stepRow}>
      <View style={styles.lineCol}>
        <Animated.View
          style={[
            styles.dot,
            { backgroundColor: isDone ? colorPrimary : colorBorder, borderColor: isDone ? colorPrimary : colorBorder },
            dotAnimatedStyle,
          ]}
        />
        {!isLast && (
          <View
            style={[
              styles.line,
              { backgroundColor: isDone ? colorPrimary : colorBorder },
            ]}
          />
        )}
      </View>
      <View style={styles.labelCol}>
        <ThemedText
          style={[
            styles.label,
            isCurrent && styles.labelCurrent,
            isDone && { color: colorPrimary },
          ]}
        >
          {stepLabel}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 8,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: 28,
  },
  lineCol: {
    width: 24,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 12,
    marginVertical: 2,
  },
  labelCol: {
    flex: 1,
    paddingLeft: 10,
    paddingTop: 0,
  },
  label: {
    fontSize: 13,
    opacity: 0.8,
  },
  labelCurrent: {
    fontWeight: '600',
    opacity: 1,
  },
  cancelled: {
    fontSize: 14,
    fontStyle: 'italic',
    opacity: 0.8,
  },
});
