import { getDatabase } from '../database';
import type { UserProfile } from '../../types';

export async function getUserProfile(): Promise<UserProfile | null> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<UserProfile>('SELECT * FROM user_profile WHERE id = 1');
  return result ?? null;
}

export async function createUserProfile(profile: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO user_profile (id, nombre, peso_kg, altura_cm, edad, sexo, nivel_actividad, objetivo_deficit, pct_proteina, pct_carbos, pct_grasa, grasa_corporal_actual, grasa_corporal_objetivo, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    [
      profile.nombre,
      profile.peso_kg,
      profile.altura_cm,
      profile.edad,
      profile.sexo,
      profile.nivel_actividad,
      profile.objetivo_deficit,
      profile.pct_proteina,
      profile.pct_carbos,
      profile.pct_grasa,
      profile.grasa_corporal_actual ?? null,
      profile.grasa_corporal_objetivo ?? null,
    ]
  );
}

export async function updateUserProfile(updates: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  for (const [key, value] of Object.entries(updates)) {
    fields.push(`${key} = ?`);
    values.push(value as string | number | null);
  }

  if (fields.length === 0) return;

  fields.push("updated_at = datetime('now')");
  await db.runAsync(`UPDATE user_profile SET ${fields.join(', ')} WHERE id = 1`, values);
}
