export interface UserProfile {
  id: number;
  nombre: string | null;
  peso_kg: number;
  altura_cm: number;
  edad: number;
  sexo: 'M' | 'F';
  nivel_actividad: number;
  objetivo_deficit: number;
  pct_proteina: number;
  pct_carbos: number;
  pct_grasa: number;
  grasa_corporal_actual: number | null;
  grasa_corporal_objetivo: number | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  nombre: string;
  marca: string | null;
  categoria: string | null;
  porcion_referencia: string;
  calorias_por_porcion: number;
  proteinas_g: number;
  carbohidratos_g: number;
  grasas_g: number;
  fibra_g: number | null;
  sodio_mg: number | null;
  foto_etiqueta_uri: string | null;
  foto_empaque_uri: string | null;
  fuente: 'etiqueta' | 'estimacion';
  notas: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductAlias {
  id: number;
  product_id: number;
  alias: string;
  created_at: string;
}

export interface Meal {
  id: number;
  fecha: string;
  tipo_comida: TipoComida | null;
  notas: string | null;
  created_at: string;
}

export interface MealItem {
  id: number;
  meal_id: number;
  product_id: number | null;
  nombre_custom: string | null;
  cantidad_porciones: number;
  calorias: number;
  proteinas_g: number;
  carbohidratos_g: number;
  grasas_g: number;
  created_at: string;
}

export interface MacroTotals {
  calorias: number;
  proteinas_g: number;
  carbohidratos_g: number;
  grasas_g: number;
}

export interface MacroTargets extends MacroTotals {
  bmr: number;
  tdee: number;
}

export interface DailyLog {
  fecha: string;
  meals: (Meal & { items: (MealItem & { product?: Product })[] })[];
  totals: MacroTotals;
  targets: MacroTargets;
  remaining: MacroTotals;
}

export type AlertLevel = 'green' | 'yellow' | 'red';

export interface DailyAlert {
  level: AlertLevel;
  message: string;
}

export interface Suggestion {
  products: { product: Product; porciones: number }[];
  totals: MacroTotals;
  description: string;
}

export interface LabelScanResult {
  nombre_producto: string;
  marca: string | null;
  porcion_referencia: string;
  calorias: number;
  proteinas_g: number;
  carbohidratos_g: number;
  grasas_g: number;
  fibra_g: number | null;
  sodio_mg: number | null;
}

export interface EstimationResult {
  nombre: string;
  porcion_referencia: string;
  calorias: number;
  proteinas_g: number;
  carbohidratos_g: number;
  grasas_g: number;
  confianza: 'alta' | 'media' | 'baja';
}

export type TipoComida = 'desayuno' | 'comida' | 'almuerzo' | 'postentreno';

export const TIPO_COMIDA_LABELS: Record<TipoComida, string> = {
  desayuno: 'Desayuno',
  comida: '2da Comida',
  almuerzo: 'Almuerzo',
  postentreno: 'Post-entreno',
};

export const ACTIVIDAD_LABELS: { value: number; label: string }[] = [
  { value: 1.2, label: 'Sedentario (poco o nada de ejercicio)' },
  { value: 1.375, label: 'Ligero (ejercicio 1-3 días/semana)' },
  { value: 1.55, label: 'Moderado (ejercicio 3-5 días/semana)' },
  { value: 1.725, label: 'Activo (ejercicio 6-7 días/semana)' },
  { value: 1.9, label: 'Muy activo (ejercicio intenso diario)' },
];

export const OBJETIVO_LABELS: { value: number; label: string; desc: string }[] = [
  { value: -25, label: 'Déficit agresivo', desc: '-25% TDEE · Pérdida rápida de grasa' },
  { value: -15, label: 'Déficit moderado', desc: '-15% TDEE · Pérdida sostenible' },
  { value: 0, label: 'Mantenimiento', desc: 'Sin cambio · Mantener peso actual' },
  { value: 10, label: 'Volumen lean', desc: '+10% TDEE · Ganancia muscular limpia' },
  { value: 25, label: 'Volumen agresivo', desc: '+25% TDEE · Máxima ganancia de masa' },
];
