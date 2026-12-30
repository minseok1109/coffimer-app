import { parseWaterAmount } from '@/lib/timer/water';

describe('parseWaterAmount', () => {
  it('normalizes numeric strings with units and whitespace', () => {
    expect(parseWaterAmount('10 mL')).toBe(10);
    expect(parseWaterAmount('250ml')).toBe(250);
  });

  it('returns zero for missing or invalid values', () => {
    expect(parseWaterAmount(null)).toBe(0);
    expect(parseWaterAmount(undefined)).toBe(0);
    expect(parseWaterAmount('')).toBe(0);
  });
});
