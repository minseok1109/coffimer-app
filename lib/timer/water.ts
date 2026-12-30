export function parseWaterAmount(
  water: number | string | null | undefined
): number {
  const parsed = Number.parseInt(String(water ?? 0).replace(/[^\d]/g, ''), 10);

  return Number.isNaN(parsed) ? 0 : parsed;
}
