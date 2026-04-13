export function formatKcal(value: number): string {
  return `${Math.round(value)} kcal`;
}

export function formatGrams(value: number): string {
  return `${Math.round(value)}g`;
}

export function formatPorciones(value: number): string {
  if (value === 1) return '1 porción';
  if (Number.isInteger(value)) return `${value} porciones`;
  return `${value.toFixed(1)} porciones`;
}
