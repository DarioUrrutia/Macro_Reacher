import type { UserProfile, MacroTargets } from '../types';

export function calculateBMR(profile: UserProfile): number {
  const base = 10 * profile.peso_kg + 6.25 * profile.altura_cm - 5 * profile.edad;
  return profile.sexo === 'M' ? base + 5 : base - 161;
}

export function calculateTDEE(profile: UserProfile): number {
  return calculateBMR(profile) * profile.nivel_actividad;
}

export function calculateTargets(profile: UserProfile): MacroTargets {
  const bmr = calculateBMR(profile);
  const tdee = bmr * profile.nivel_actividad;
  // objetivo_deficit is now a percentage: -25, -15, 0, 10, 25
  const targetCalories = tdee * (1 + profile.objetivo_deficit / 100);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calorias: Math.round(targetCalories),
    proteinas_g: Math.round((targetCalories * profile.pct_proteina) / 4),
    carbohidratos_g: Math.round((targetCalories * profile.pct_carbos) / 4),
    grasas_g: Math.round((targetCalories * profile.pct_grasa) / 9),
  };
}
