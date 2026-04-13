import { getDatabase } from '../database';
import type { MealItem } from '../../types';

export async function getMealItems(mealId: number): Promise<MealItem[]> {
  const db = await getDatabase();
  return db.getAllAsync<MealItem>(
    'SELECT * FROM meal_items WHERE meal_id = ? ORDER BY created_at ASC',
    [mealId]
  );
}

export async function addMealItem(item: Omit<MealItem, 'id' | 'created_at'>): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO meal_items (meal_id, product_id, nombre_custom, cantidad_porciones, calorias, proteinas_g, carbohidratos_g, grasas_g)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.meal_id,
      item.product_id,
      item.nombre_custom,
      item.cantidad_porciones,
      item.calorias,
      item.proteinas_g,
      item.carbohidratos_g,
      item.grasas_g,
    ]
  );
  return result.lastInsertRowId;
}

export async function removeMealItem(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM meal_items WHERE id = ?', [id]);
}

export async function getDailyTotals(fecha: string): Promise<{ calorias: number; proteinas_g: number; carbohidratos_g: number; grasas_g: number }> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{
    calorias: number;
    proteinas_g: number;
    carbohidratos_g: number;
    grasas_g: number;
  }>(
    `SELECT
      COALESCE(SUM(mi.calorias), 0) as calorias,
      COALESCE(SUM(mi.proteinas_g), 0) as proteinas_g,
      COALESCE(SUM(mi.carbohidratos_g), 0) as carbohidratos_g,
      COALESCE(SUM(mi.grasas_g), 0) as grasas_g
     FROM meal_items mi
     JOIN meals m ON m.id = mi.meal_id
     WHERE m.fecha = ?`,
    [fecha]
  );
  return result ?? { calorias: 0, proteinas_g: 0, carbohidratos_g: 0, grasas_g: 0 };
}
