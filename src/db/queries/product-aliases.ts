import { getDatabase } from '../database';
import type { ProductAlias } from '../../types';

export async function getAliasesForProduct(productId: number): Promise<ProductAlias[]> {
  const db = await getDatabase();
  return db.getAllAsync<ProductAlias>(
    'SELECT * FROM product_aliases WHERE product_id = ? ORDER BY alias COLLATE NOCASE',
    [productId]
  );
}

export async function addAlias(productId: number, alias: string): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO product_aliases (product_id, alias) VALUES (?, ?)',
    [productId, alias]
  );
  return result.lastInsertRowId;
}

export async function removeAlias(aliasId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM product_aliases WHERE id = ?', [aliasId]);
}
