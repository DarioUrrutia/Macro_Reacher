import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;

  db = await SQLite.openDatabaseAsync('macroreacher.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync(CREATE_TABLES_SQL);

  // Migrate old absolute deficit values (e.g. 500) to percentage format (e.g. -15)
  await db.execAsync(
    `UPDATE user_profile SET objetivo_deficit = -15 WHERE objetivo_deficit > 50 OR objetivo_deficit < -50;`
  );

  // Migrate meals table: make tipo_comida nullable and support new values
  const checkSql = await db.getFirstAsync<{ sql: string }>(
    `SELECT sql FROM sqlite_master WHERE type='table' AND name='meals'`
  );
  if (checkSql?.sql && (checkSql.sql.includes("'cena'") || checkSql.sql.includes("NOT NULL CHECK"))) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS meals_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fecha TEXT NOT NULL,
        tipo_comida TEXT CHECK(tipo_comida IS NULL OR tipo_comida IN ('desayuno', 'comida', 'almuerzo', 'postentreno')),
        notas TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      UPDATE meals SET tipo_comida = 'comida' WHERE tipo_comida = 'cena';
      UPDATE meals SET tipo_comida = 'postentreno' WHERE tipo_comida = 'snack';
      INSERT INTO meals_new SELECT * FROM meals;
      DROP TABLE meals;
      ALTER TABLE meals_new RENAME TO meals;
      CREATE INDEX IF NOT EXISTS idx_meals_fecha ON meals(fecha);
    `);
  }

  // Add body fat columns to user_profile if missing
  const profileSql = await db.getFirstAsync<{ sql: string }>(
    `SELECT sql FROM sqlite_master WHERE type='table' AND name='user_profile'`
  );
  if (profileSql?.sql && !profileSql.sql.includes('grasa_corporal_actual')) {
    await db.execAsync(`ALTER TABLE user_profile ADD COLUMN grasa_corporal_actual REAL;`);
    await db.execAsync(`ALTER TABLE user_profile ADD COLUMN grasa_corporal_objetivo REAL;`);
  }

  return db;
}
