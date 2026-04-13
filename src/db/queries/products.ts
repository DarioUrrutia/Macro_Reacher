import { getDatabase } from '../database';
import type { Product } from '../../types';

export async function getAllProducts(): Promise<Product[]> {
  const db = await getDatabase();
  return db.getAllAsync<Product>('SELECT * FROM products ORDER BY nombre COLLATE NOCASE');
}

export async function getProductById(id: number): Promise<Product | null> {
  const db = await getDatabase();
  return (await db.getFirstAsync<Product>('SELECT * FROM products WHERE id = ?', [id])) ?? null;
}

export async function searchProducts(query: string): Promise<Product[]> {
  const db = await getDatabase();
  const pattern = `%${query}%`;
  return db.getAllAsync<Product>(
    `SELECT DISTINCT p.* FROM products p
     LEFT JOIN product_aliases pa ON pa.product_id = p.id
     WHERE p.nombre LIKE ? COLLATE NOCASE
        OR p.marca LIKE ? COLLATE NOCASE
        OR pa.alias LIKE ? COLLATE NOCASE
     ORDER BY p.nombre COLLATE NOCASE`,
    [pattern, pattern, pattern]
  );
}

export async function createProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO products (nombre, marca, categoria, porcion_referencia, calorias_por_porcion, proteinas_g, carbohidratos_g, grasas_g, fibra_g, sodio_mg, foto_etiqueta_uri, foto_empaque_uri, fuente, notas)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      product.nombre,
      product.marca,
      product.categoria,
      product.porcion_referencia,
      product.calorias_por_porcion,
      product.proteinas_g,
      product.carbohidratos_g,
      product.grasas_g,
      product.fibra_g,
      product.sodio_mg,
      product.foto_etiqueta_uri,
      product.foto_empaque_uri,
      product.fuente,
      product.notas,
    ]
  );
  return result.lastInsertRowId;
}

export async function updateProduct(id: number, updates: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  for (const [key, value] of Object.entries(updates)) {
    fields.push(`${key} = ?`);
    values.push(value as string | number | null);
  }

  if (fields.length === 0) return;
  fields.push("updated_at = datetime('now')");
  values.push(id);

  await db.runAsync(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteProduct(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM products WHERE id = ?', [id]);
}
