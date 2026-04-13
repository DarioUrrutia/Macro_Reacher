import { getDatabase } from '../database';
import type { Meal, TipoComida } from '../../types';

export async function getMealsByDate(fecha: string): Promise<Meal[]> {
  const db = await getDatabase();
  return db.getAllAsync<Meal>(
    'SELECT * FROM meals WHERE fecha = ? ORDER BY created_at ASC',
    [fecha]
  );
}

export async function createMeal(fecha: string, tipoComida: TipoComida | null, notas?: string): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO meals (fecha, tipo_comida, notas) VALUES (?, ?, ?)',
    [fecha, tipoComida, notas ?? null]
  );
  return result.lastInsertRowId;
}

export async function deleteMeal(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM meals WHERE id = ?', [id]);
}
