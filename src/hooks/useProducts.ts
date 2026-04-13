import { useEffect, useState, useCallback } from 'react';
import { getAllProducts, searchProducts } from '../db/queries/products';
import type { Product } from '../types';

export function useProducts(searchQuery?: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const results = searchQuery
      ? await searchProducts(searchQuery)
      : await getAllProducts();
    setProducts(results);
    setLoading(false);
  }, [searchQuery]);

  useEffect(() => {
    load();
  }, [load]);

  return { products, loading, reload: load };
}
