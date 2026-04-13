import { useEffect, useState, useCallback } from 'react';
import { getMealsByDate } from '../db/queries/meals';
import { getMealItems, getDailyTotals } from '../db/queries/meal-items';
import { getProductById } from '../db/queries/products';
import type { Meal, MealItem, Product, MacroTotals, MacroTargets } from '../types';

type MealWithItems = Meal & { items: (MealItem & { product?: Product })[] };

export function useDailyLog(fecha: string, targets: MacroTargets | null) {
  const [meals, setMeals] = useState<MealWithItems[]>([]);
  const [totals, setTotals] = useState<MacroTotals>({ calorias: 0, proteinas_g: 0, carbohidratos_g: 0, grasas_g: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const dayMeals = await getMealsByDate(fecha);
    const mealsWithItems: MealWithItems[] = [];

    for (const meal of dayMeals) {
      const items = await getMealItems(meal.id);
      const itemsWithProducts = await Promise.all(
        items.map(async (item) => {
          const product = item.product_id ? (await getProductById(item.product_id)) ?? undefined : undefined;
          return { ...item, product };
        })
      );
      mealsWithItems.push({ ...meal, items: itemsWithProducts });
    }

    const dayTotals = await getDailyTotals(fecha);
    setMeals(mealsWithItems);
    setTotals(dayTotals);
    setLoading(false);
  }, [fecha]);

  useEffect(() => {
    load();
  }, [load]);

  const remaining: MacroTotals = targets
    ? {
        calorias: targets.calorias - totals.calorias,
        proteinas_g: targets.proteinas_g - totals.proteinas_g,
        carbohidratos_g: targets.carbohidratos_g - totals.carbohidratos_g,
        grasas_g: targets.grasas_g - totals.grasas_g,
      }
    : { calorias: 0, proteinas_g: 0, carbohidratos_g: 0, grasas_g: 0 };

  return { meals, totals, remaining, loading, reload: load };
}
