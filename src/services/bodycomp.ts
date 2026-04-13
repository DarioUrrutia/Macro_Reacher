import type { UserProfile } from '../types';

export interface BodyCompGoal {
  pesoActual: number;
  grasaActual: number;
  grasaObjetivo: number;
  masaMagra: number;
  grasaKgActual: number;
  grasaKgObjetivo: number;
  pesoObjetivo: number;
  kgPorPerder: number;
  semanasEstimadas: number;
  deficitDiario: number;
}

/**
 * Calcula objetivos de composición corporal basados en el perfil del usuario.
 *
 * - 1 kg de grasa ≈ 7700 kcal
 * - El déficit diario viene del objetivo seleccionado (% del TDEE)
 * - El timeline se calcula según ese déficit real
 */
export function calculateBodyCompGoal(
  profile: UserProfile,
  tdee: number
): BodyCompGoal | null {
  if (!profile.grasa_corporal_actual || !profile.grasa_corporal_objetivo) return null;

  const pesoActual = profile.peso_kg;
  const grasaActual = profile.grasa_corporal_actual;
  const grasaObjetivo = profile.grasa_corporal_objetivo;

  const masaMagra = pesoActual * (1 - grasaActual / 100);
  const grasaKgActual = pesoActual * (grasaActual / 100);

  // Peso objetivo asumiendo que la masa magra se mantiene
  const pesoObjetivo = masaMagra / (1 - grasaObjetivo / 100);
  const grasaKgObjetivo = pesoObjetivo * (grasaObjetivo / 100);

  const kgPorPerder = pesoActual - pesoObjetivo;

  // Déficit diario según el objetivo seleccionado por el usuario (% del TDEE)
  const deficitDiario = Math.abs(tdee * profile.objetivo_deficit / 100);

  // Timeline basado en el déficit real del usuario
  // 7700 kcal ≈ 1 kg de grasa
  const perdidaSemanalKg = deficitDiario > 0 ? (deficitDiario * 7) / 7700 : 0;
  const semanasEstimadas = perdidaSemanalKg > 0 ? Math.abs(kgPorPerder) / perdidaSemanalKg : 0;

  return {
    pesoActual,
    grasaActual,
    grasaObjetivo,
    masaMagra: Math.round(masaMagra * 10) / 10,
    grasaKgActual: Math.round(grasaKgActual * 10) / 10,
    grasaKgObjetivo: Math.round(grasaKgObjetivo * 10) / 10,
    pesoObjetivo: Math.round(pesoObjetivo * 10) / 10,
    kgPorPerder: Math.round(kgPorPerder * 10) / 10,
    semanasEstimadas: Math.round(semanasEstimadas),
    deficitDiario: Math.round(deficitDiario),
  };
}
