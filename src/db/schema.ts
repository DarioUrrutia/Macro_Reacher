export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  nombre TEXT,
  peso_kg REAL NOT NULL,
  altura_cm REAL NOT NULL,
  edad INTEGER NOT NULL,
  sexo TEXT NOT NULL CHECK(sexo IN ('M', 'F')),
  nivel_actividad REAL NOT NULL DEFAULT 1.55,
  objetivo_deficit REAL NOT NULL DEFAULT -15,
  pct_proteina REAL NOT NULL DEFAULT 0.30,
  pct_carbos REAL NOT NULL DEFAULT 0.45,
  pct_grasa REAL NOT NULL DEFAULT 0.25,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  marca TEXT,
  categoria TEXT,
  porcion_referencia TEXT NOT NULL,
  calorias_por_porcion REAL NOT NULL,
  proteinas_g REAL NOT NULL,
  carbohidratos_g REAL NOT NULL,
  grasas_g REAL NOT NULL,
  fibra_g REAL,
  sodio_mg REAL,
  foto_etiqueta_uri TEXT,
  foto_empaque_uri TEXT,
  fuente TEXT NOT NULL CHECK(fuente IN ('etiqueta', 'estimacion')),
  notas TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS product_aliases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  alias TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS meals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL,
  tipo_comida TEXT CHECK(tipo_comida IS NULL OR tipo_comida IN ('desayuno', 'comida', 'almuerzo', 'postentreno')),
  notas TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meal_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  meal_id INTEGER NOT NULL,
  product_id INTEGER,
  nombre_custom TEXT,
  cantidad_porciones REAL NOT NULL DEFAULT 1,
  calorias REAL NOT NULL,
  proteinas_g REAL NOT NULL,
  carbohidratos_g REAL NOT NULL,
  grasas_g REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_meals_fecha ON meals(fecha);
CREATE INDEX IF NOT EXISTS idx_meal_items_meal_id ON meal_items(meal_id);
CREATE INDEX IF NOT EXISTS idx_product_aliases_product_id ON product_aliases(product_id);
CREATE INDEX IF NOT EXISTS idx_product_aliases_alias ON product_aliases(alias COLLATE NOCASE);
`;
