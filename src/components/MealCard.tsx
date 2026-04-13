import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { TIPO_COMIDA_LABELS, type Meal, type MealItem, type Product } from '../types';
import { formatTime } from '../utils/date';
import { formatKcal } from '../utils/format';

type MealWithItems = Meal & { items: (MealItem & { product?: Product })[] };

interface Props {
  meal: MealWithItems;
  onPress?: () => void;
}

const TIPO_ICONS: Record<string, string> = {
  desayuno: '🌅',
  comida: '🍽️',
  almuerzo: '☀️',
  postentreno: '💪',
};

export function MealCard({ meal, onPress }: Props) {
  const totalKcal = meal.items.reduce((sum, item) => sum + item.calorias, 0);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.icon}>{(meal.tipo_comida && TIPO_ICONS[meal.tipo_comida]) || '🍽️'}</Text>
        <Text style={styles.tipo}>{meal.tipo_comida ? TIPO_COMIDA_LABELS[meal.tipo_comida] : 'Comida'}</Text>
        <Text style={styles.time}>{formatTime(meal.created_at)}</Text>
        <Text style={styles.kcal}>{formatKcal(totalKcal)}</Text>
      </View>
      {meal.items.map((item) => (
        <Text key={item.id} style={styles.item} numberOfLines={1}>
          {item.product?.nombre ?? item.nombre_custom ?? 'Item'} — {formatKcal(item.calorias)}
        </Text>
      ))}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  icon: {
    fontSize: FONT_SIZES.lg,
    marginRight: SPACING.xs,
  },
  tipo: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  time: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginRight: SPACING.sm,
  },
  kcal: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.primary,
  },
  item: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: 28,
    marginTop: 2,
  },
});
