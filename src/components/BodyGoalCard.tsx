import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import type { BodyCompGoal } from '../services/bodycomp';

interface Props {
  goal: BodyCompGoal;
}

export function BodyGoalCard({ goal }: Props) {
  const isLosing = goal.kgPorPerder > 0;
  const progress = isLosing
    ? Math.max(0, Math.min(1, 1 - (goal.grasaActual - goal.grasaObjetivo) / (goal.grasaActual)))
    : 1;

  const mesesEstimados = Math.round(goal.semanasEstimadas / 4.3);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Objetivo corporal</Text>

      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{goal.grasaActual}%</Text>
          <Text style={styles.statLabel}>Grasa actual</Text>
        </View>
        <View style={styles.arrow}>
          <Text style={styles.arrowText}>{isLosing ? '>' : '<'}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: COLORS.success }]}>{goal.grasaObjetivo}%</Text>
          <Text style={styles.statLabel}>Objetivo</Text>
        </View>
      </View>

      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Text style={styles.detailValue}>{goal.pesoActual} kg</Text>
          <Text style={styles.detailLabel}>Peso actual</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailValue}>{goal.pesoObjetivo} kg</Text>
          <Text style={styles.detailLabel}>Peso objetivo</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailValue}>{goal.masaMagra} kg</Text>
          <Text style={styles.detailLabel}>Masa magra</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailValue}>{Math.abs(goal.kgPorPerder)} kg</Text>
          <Text style={styles.detailLabel}>{isLosing ? 'Por perder' : 'Por ganar'}</Text>
        </View>
      </View>

      <View style={styles.timeline}>
        <Text style={styles.timelineText}>
          {mesesEstimados > 0
            ? `Estimado: ~${mesesEstimados} ${mesesEstimados === 1 ? 'mes' : 'meses'} (${goal.semanasEstimadas} semanas)`
            : 'Ya alcanzaste tu objetivo'}
        </Text>
        {goal.deficitDiario > 0 && (
          <Text style={styles.timelineDetail}>
            Déficit recomendado: ~{goal.deficitDiario} kcal/día
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: FONT_SIZES.xxl, fontWeight: '700', color: COLORS.primary },
  statLabel: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginTop: 2 },
  arrow: { paddingHorizontal: SPACING.md },
  arrowText: { fontSize: FONT_SIZES.xxl, color: COLORS.textLight, fontWeight: '300' },
  progressBg: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 4,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.sm,
  },
  detailItem: {
    width: '50%',
    paddingVertical: SPACING.xs,
  },
  detailValue: { fontSize: FONT_SIZES.lg, fontWeight: '600', color: COLORS.text },
  detailLabel: { fontSize: FONT_SIZES.xs, color: COLORS.textLight },
  timeline: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    marginTop: SPACING.xs,
  },
  timelineText: { fontSize: FONT_SIZES.md, color: COLORS.text, fontWeight: '600' },
  timelineDetail: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginTop: 4 },
});
