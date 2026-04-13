import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import type { DailyAlert } from '../types';

interface Props {
  alert: DailyAlert;
}

const ALERT_COLORS = {
  green: { bg: COLORS.success + '15', border: COLORS.success, text: COLORS.success },
  yellow: { bg: COLORS.warning + '25', border: COLORS.warning, text: '#856404' },
  red: { bg: COLORS.error + '15', border: COLORS.error, text: COLORS.error },
};

export function AlertBanner({ alert }: Props) {
  const colors = ALERT_COLORS[alert.level];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, borderLeftColor: colors.border }]}>
      <Text style={[styles.icon]}>
        {alert.level === 'red' ? '⚠️' : alert.level === 'yellow' ? '⚡' : '✅'}
      </Text>
      <Text style={[styles.text, { color: colors.text }]}>{alert.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
  },
  icon: {
    fontSize: FONT_SIZES.lg,
    marginRight: SPACING.sm,
  },
  text: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    flex: 1,
  },
});
