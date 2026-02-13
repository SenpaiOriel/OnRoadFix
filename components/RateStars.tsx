import { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';

export function RateStars({
  value,
  onChange,
  readonly = false,
}: {
  value: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const display = readonly ? value : hover || value;

  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((n) => (
        <TouchableOpacity
          key={n}
          style={styles.star}
          onPress={() => !readonly && onChange?.(n)}
          onPressIn={() => !readonly && setHover(n)}
          onPressOut={() => !readonly && setHover(0)}
          disabled={readonly}
          activeOpacity={0.7}
        >
          <ThemedText style={[styles.starChar, n > display && styles.starEmpty]}>
            {n <= display ? '★' : '☆'}
          </ThemedText>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  star: {
    padding: 4,
  },
  starChar: {
    fontSize: 28,
    color: '#eab308',
  },
  starEmpty: {
    color: '#d1d5db',
    opacity: 0.9,
  },
});
