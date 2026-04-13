import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import type { Suggestion } from '../types';

interface Props {
  suggestion: Suggestion;
}

export function SuggestionCard({ suggestion }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.description}>{suggestion.description}</Text>
      <View style={styles.macros}>
        <Text style={styles.macro}>{Math.round(suggestion.totals.proteinas_g)}g prot</Text>
        <Text style={styles.macro}>{Math.round(suggestion.totals.carbohidratos_g)}g carbs</Text>
        <Text style={styles.macro}>{Math.round(suggestion.totals.grasas_g)}g grasa</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginRight: SPACING.sm,
    minWidth: 220,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  description: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  macros: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  macro: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
});
