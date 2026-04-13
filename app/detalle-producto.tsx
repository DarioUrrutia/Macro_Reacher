import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../src/constants/theme';
import { getProductById, updateProduct, deleteProduct } from '../src/db/queries/products';
import { getAliasesForProduct, addAlias, removeAlias } from '../src/db/queries/product-aliases';
import { formatKcal, formatGrams } from '../src/utils/format';
import type { Product, ProductAlias } from '../src/types';

export default function DetalleProductoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [aliases, setAliases] = useState<ProductAlias[]>([]);
  const [newAlias, setNewAlias] = useState('');

  const load = async () => {
    if (!id) return;
    const p = await getProductById(parseInt(id, 10));
    setProduct(p);
    if (p) {
      const a = await getAliasesForProduct(p.id);
      setAliases(a);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleAddAlias = async () => {
    if (!product || !newAlias.trim()) return;
    await addAlias(product.id, newAlias.trim());
    setNewAlias('');
    load();
  };

  const handleRemoveAlias = async (aliasId: number) => {
    await removeAlias(aliasId);
    load();
  };

  const handleDelete = () => {
    Alert.alert('Eliminar producto', '¿Seguro? Se eliminará de tu memoria.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          if (product) {
            await deleteProduct(product.id);
            router.back();
          }
        },
      },
    ]);
  };

  if (!product) return <View style={styles.container} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {product.foto_empaque_uri && (
        <Image source={{ uri: product.foto_empaque_uri }} style={styles.image} />
      )}

      <Text style={styles.nombre}>{product.nombre}</Text>
      {product.marca && <Text style={styles.marca}>{product.marca}</Text>}

      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          {product.fuente === 'etiqueta' ? '📷 Escaneado de etiqueta' : '🤖 Estimado por IA'}
        </Text>
      </View>

      <View style={styles.macroCard}>
        <Text style={styles.macroTitle}>Valores por {product.porcion_referencia}</Text>
        <View style={styles.macroRow}>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{formatKcal(product.calorias_por_porcion)}</Text>
            <Text style={styles.macroLabel}>Calorías</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{formatGrams(product.proteinas_g)}</Text>
            <Text style={styles.macroLabel}>Proteína</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{formatGrams(product.carbohidratos_g)}</Text>
            <Text style={styles.macroLabel}>Carbos</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{formatGrams(product.grasas_g)}</Text>
            <Text style={styles.macroLabel}>Grasa</Text>
          </View>
        </View>
      </View>

      {product.foto_etiqueta_uri && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Etiqueta nutricional</Text>
          <Image source={{ uri: product.foto_etiqueta_uri }} style={styles.etiquetaImage} />
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alias</Text>
        {aliases.map((a) => (
          <View key={a.id} style={styles.aliasRow}>
            <Text style={styles.aliasText}>{a.alias}</Text>
            <TouchableOpacity onPress={() => handleRemoveAlias(a.id)}>
              <Text style={styles.aliasDelete}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
        <View style={styles.aliasInputRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={newAlias}
            onChangeText={setNewAlias}
            placeholder="Agregar alias..."
          />
          <TouchableOpacity style={styles.aliasAddBtn} onPress={handleAddAlias}>
            <Text style={styles.aliasAddText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>Eliminar producto</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: SPACING.xxl * 2 },
  image: { width: '100%', height: 200, resizeMode: 'cover' },
  nombre: { fontSize: FONT_SIZES.title, fontWeight: '700', color: COLORS.text, paddingHorizontal: SPACING.lg, marginTop: SPACING.lg },
  marca: { fontSize: FONT_SIZES.lg, color: COLORS.textSecondary, paddingHorizontal: SPACING.lg, marginTop: SPACING.xs },
  badge: { marginHorizontal: SPACING.lg, marginTop: SPACING.sm },
  badgeText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary },
  macroCard: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg,
    margin: SPACING.lg, borderWidth: 1, borderColor: COLORS.border,
  },
  macroTitle: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary, marginBottom: SPACING.md, textAlign: 'center' },
  macroRow: { flexDirection: 'row', justifyContent: 'space-around' },
  macroItem: { alignItems: 'center' },
  macroValue: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.text },
  macroLabel: { fontSize: FONT_SIZES.xs, color: COLORS.textSecondary, marginTop: 2 },
  section: { paddingHorizontal: SPACING.lg, marginTop: SPACING.lg },
  sectionTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  etiquetaImage: { width: '100%', height: 250, borderRadius: BORDER_RADIUS.md, resizeMode: 'contain', backgroundColor: COLORS.white },
  aliasRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  aliasText: { fontSize: FONT_SIZES.lg, color: COLORS.text },
  aliasDelete: { fontSize: FONT_SIZES.lg, color: COLORS.accent, padding: SPACING.xs },
  aliasInputRow: { flexDirection: 'row', marginTop: SPACING.sm, gap: SPACING.sm },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, fontSize: FONT_SIZES.lg, backgroundColor: COLORS.white,
  },
  aliasAddBtn: { backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.sm, width: 48, alignItems: 'center', justifyContent: 'center' },
  aliasAddText: { color: COLORS.white, fontSize: FONT_SIZES.xxl, fontWeight: '700' },
  deleteBtn: { padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.xl },
  deleteBtnText: { color: COLORS.accent, fontSize: FONT_SIZES.lg, fontWeight: '600' },
});
