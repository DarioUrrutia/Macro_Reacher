import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { formatRemaining } from '../services/suggestions';
import type { MacroTotals } from '../types';

interface Props {
  remaining: MacroTotals;
}

export function RemainingBanner({ remaining }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{formatRemaining(remaining)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primaryLight + '15',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
  },
  text: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '500',
  },
});
