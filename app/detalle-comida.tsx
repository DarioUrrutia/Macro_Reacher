import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../src/constants/theme';
import { getMealItems, removeMealItem } from '../src/db/queries/meal-items';
import { getProductById } from '../src/db/queries/products';
import { deleteMeal } from '../src/db/queries/meals';
import { formatKcal, formatGrams } from '../src/utils/format';
import type { MealItem, Product } from '../src/types';

type ItemWithProduct = MealItem & { product?: Product };

export default function DetalleComidaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [items, setItems] = useState<ItemWithProduct[]>([]);

  const load = async () => {
    if (!id) return;
    const mealItems = await getMealItems(parseInt(id, 10));
    const withProducts = await Promise.all(
      mealItems.map(async (item) => {
        const product = item.product_id ? (await getProductById(item.product_id)) ?? undefined : undefined;
        return { ...item, product };
      })
    );
    setItems(withProducts);
  };

  useEffect(() => { load(); }, [id]);

  const handleDeleteItem = (itemId: number) => {
    Alert.alert('Eliminar', '¿Seguro que quieres eliminar este item?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          await removeMealItem(itemId);
          load();
        },
      },
    ]);
  };

  const handleDeleteMeal = () => {
    Alert.alert('Eliminar comida', '¿Eliminar esta comida completa?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          await deleteMeal(parseInt(id!, 10));
          router.back();
        },
      },
    ]);
  };

  const totalKcal = items.reduce((sum, i) => sum + i.calorias, 0);
  const totalProt = items.reduce((sum, i) => sum + i.proteinas_g, 0);
  const totalCarbs = items.reduce((sum, i) => sum + i.carbohidratos_g, 0);
  const totalGrasas = items.reduce((sum, i) => sum + i.grasas_g, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.totalCard}>
        <Text style={styles.totalKcal}>{formatKcal(totalKcal)}</Text>
        <View style={styles.totalMacros}>
          <Text style={styles.macroText}>{formatGrams(totalProt)} prot</Text>
          <Text style={styles.macroText}>{formatGrams(totalCarbs)} carbs</Text>
          <Text style={styles.macroText}>{formatGrams(totalGrasas)} grasa</Text>
        </View>
      </View>

      {items.map((item) => (
        <View key={item.id} style={styles.itemCard}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.product?.nombre ?? item.nombre_custom ?? 'Item'}</Text>
            <Text style={styles.itemDetail}>
              {item.cantidad_porciones} porción(es) · {formatKcal(item.calorias)}
            </Text>
            <Text style={styles.itemMacros}>
              {formatGrams(item.proteinas_g)} P · {formatGrams(item.carbohidratos_g)} C · {formatGrams(item.grasas_g)} G
            </Text>
          </View>
          <TouchableOpacity onPress={() => handleDeleteItem(item.id)}>
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteMeal}>
        <Text style={styles.deleteBtnText}>Eliminar comida completa</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl * 2 },
  totalCard: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg,
    marginBottom: SPACING.lg, alignItems: 'center',
  },
  totalKcal: { color: COLORS.white, fontSize: FONT_SIZES.xxxl, fontWeight: '700' },
  totalMacros: { flexDirection: 'row', gap: SPACING.lg, marginTop: SPACING.sm },
  macroText: { color: COLORS.white, fontSize: FONT_SIZES.md, opacity: 0.9 },
  itemCard: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md,
    marginBottom: SPACING.sm, flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: FONT_SIZES.lg, fontWeight: '600', color: COLORS.text },
  itemDetail: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary, marginTop: 2 },
  itemMacros: { fontSize: FONT_SIZES.sm, color: COLORS.textLight, marginTop: 2 },
  deleteIcon: { fontSize: 20, padding: SPACING.sm },
  deleteBtn: { padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.lg },
  deleteBtnText: { color: COLORS.accent, fontSize: FONT_SIZES.lg, fontWeight: '600' },
});
