import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { useProducts } from '../../src/hooks/useProducts';
import { ProductCard } from '../../src/components/ProductCard';

export default function ProductosScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { products, loading, reload } = useProducts(search || undefined);

  useFocusEffect(useCallback(() => { reload(); }, []));

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
        placeholder="Buscar por nombre, marca o alias..."
        placeholderTextColor={COLORS.textLight}
      />

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => router.push({ pathname: '/detalle-producto', params: { id: item.id.toString() } })}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {loading ? 'Cargando...' : search ? 'No se encontraron productos' : 'No hay productos guardados.\nEscanea una etiqueta para empezar.'}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  searchInput: {
    margin: SPACING.lg, padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm, backgroundColor: COLORS.white,
    borderWidth: 1, borderColor: COLORS.border, fontSize: FONT_SIZES.lg,
  },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl },
  empty: { textAlign: 'center', color: COLORS.textSecondary, fontSize: FONT_SIZES.lg, marginTop: SPACING.xxl },
});
