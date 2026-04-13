import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING } from '../src/constants/theme';
import { ProductPicker } from '../src/components/ProductPicker';
import { searchProducts } from '../src/db/queries/products';
import type { Product } from '../src/types';

export default function SeleccionarProductoScreen() {
  const router = useRouter();
  const { query } = useLocalSearchParams<{ query: string }>();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (query) {
      searchProducts(query).then(setProducts);
    }
  }, [query]);

  return (
    <View style={styles.container}>
      <ProductPicker
        products={products}
        onSelect={(product) => {
          router.back();
          // Product selection is handled by the parent screen
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white, padding: SPACING.lg },
});
