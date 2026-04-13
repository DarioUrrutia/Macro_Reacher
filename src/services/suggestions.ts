import type { Product, MacroTotals, Suggestion, DailyAlert, AlertLevel, TipoComida } from '../types';

export function getAlertLevel(remaining: MacroTotals, lastMealType: TipoComida | null | undefined): DailyAlert | null {
  const kcalLeft = remaining.calorias;

  if (kcalLeft <= 0) {
    return {
      level: 'red',
      message: `Ya superaste tu objetivo por ${Math.abs(Math.round(kcalLeft))} kcal. Intenta no comer más hoy.`,
    };
  }

  if (kcalLeft < 100 && lastMealType !== 'postentreno') {
    return {
      level: 'red',
      message: `Solo te quedan ${Math.round(kcalLeft)} kcal y aún te faltan comidas.`,
    };
  }

  if (kcalLeft < 200 && lastMealType !== 'postentreno') {
    return {
      level: 'yellow',
      message: `Te quedan ${Math.round(kcalLeft)} kcal. Planifica bien tu próxima comida.`,
    };
  }

  return null;
}

export function generateSuggestions(
  products: Product[],
  remaining: MacroTotals,
  maxSuggestions: number = 3
): Suggestion[] {
  if (remaining.calorias <= 0 || products.length === 0) return [];

  const suggestions: Suggestion[] = [];

  // Single product suggestions
  for (const product of products) {
    const maxPorciones = Math.floor(remaining.calorias / product.calorias_por_porcion * 10) / 10;
    if (maxPorciones < 0.5) continue;

    const porciones = Math.min(maxPorciones, 3);
    const totals: MacroTotals = {
      calorias: Math.round(product.calorias_por_porcion * porciones),
      proteinas_g: Math.round(product.proteinas_g * porciones),
      carbohidratos_g: Math.round(product.carbohidratos_g * porciones),
      grasas_g: Math.round(product.grasas_g * porciones),
    };

    if (totals.calorias <= remaining.calorias) {
      suggestions.push({
        products: [{ product, porciones }],
        totals,
        description: `${porciones} porción(es) de ${product.nombre} = ${totals.calorias} kcal`,
      });
    }
  }

  // Sort: prioritize suggestions that best fill remaining macros
  suggestions.sort((a, b) => {
    const scoreA = macroFitScore(a.totals, remaining);
    const scoreB = macroFitScore(b.totals, remaining);
    return scoreB - scoreA;
  });

  return suggestions.slice(0, maxSuggestions);
}

function macroFitScore(suggestion: MacroTotals, remaining: MacroTotals): number {
  const calFit = 1 - Math.abs(suggestion.calorias - remaining.calorias * 0.7) / remaining.calorias;
  const protFit = remaining.proteinas_g > 0
    ? Math.min(suggestion.proteinas_g / remaining.proteinas_g, 1)
    : 0;
  return calFit * 0.5 + protFit * 0.5;
}

export function formatRemaining(remaining: MacroTotals): string {
  if (remaining.calorias <= 0) {
    return 'Ya alcanzaste tu objetivo calórico del día';
  }
  return `Te faltan ${Math.round(remaining.calorias)} kcal, ${Math.round(remaining.proteinas_g)}g prot, ${Math.round(remaining.carbohidratos_g)}g carbs, ${Math.round(remaining.grasas_g)}g grasa`;
}
