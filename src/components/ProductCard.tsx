import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { formatKcal } from '../utils/format';
import type { Product } from '../types';

interface Props {
  product: Product;
  onPress?: () => void;
}

export function ProductCard({ product, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      {product.foto_empaque_uri ? (
        <Image source={{ uri: product.foto_empaque_uri }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>📦</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.nombre} numberOfLines={1}>{product.nombre}</Text>
        {product.marca && <Text style={styles.marca}>{product.marca}</Text>}
        <Text style={styles.macros}>
          {formatKcal(product.calorias_por_porcion)} · {Math.round(product.proteinas_g)}g P · {Math.round(product.carbohidratos_g)}g C · {Math.round(product.grasas_g)}g G
        </Text>
        <Text style={styles.porcion}>por {product.porcion_referencia}</Text>
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{product.fuente === 'etiqueta' ? '📷' : '🤖'}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.md,
  },
  placeholder: {
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 24,
  },
  info: {
    flex: 1,
  },
  nombre: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  marca: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  macros: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  porcion: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    marginTop: 2,
  },
  badge: {
    marginLeft: SPACING.sm,
  },
  badgeText: {
    fontSize: 18,
  },
});
