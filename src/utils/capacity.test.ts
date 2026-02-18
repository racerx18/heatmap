import { describe, expect, it } from 'vitest';
import { computeHeatmap, rampFactorForHour } from './capacity';
import type { ShiftBlock } from '../types';
import { buildEmptyGrid, DEFAULT_STANDARDS } from './constants';

describe('capacity calculations', () => {
  it('applies start/end ramp factors', () => {
    const shift: ShiftBlock = {
      id: '1',
      role: 'MD',
      startHour: 8,
      endHour: 16,
      days: [0],
      label: 'MD day',
    };

    expect(rampFactorForHour(shift, DEFAULT_STANDARDS.MD, 8)).toBe(DEFAULT_STANDARDS.MD.startFactor);
    expect(rampFactorForHour(shift, DEFAULT_STANDARDS.MD, 12)).toBe(1);
    expect(rampFactorForHour(shift, DEFAULT_STANDARDS.MD, 15)).toBe(DEFAULT_STANDARDS.MD.endFactor);
  });

  it('computes required pph from arrivals / capacity', () => {
    const arrivals = buildEmptyGrid();
    arrivals[0][8] = 18;
    const shifts: ShiftBlock[] = [{ id: '1', role: 'MD', startHour: 8, endHour: 16, days: [0], label: 'MD day' }];
    const heatmap = computeHeatmap(arrivals, shifts, DEFAULT_STANDARDS);
    expect(heatmap[0][8].capacity).toBeCloseTo(DEFAULT_STANDARDS.MD.basePph * DEFAULT_STANDARDS.MD.startFactor, 5);
    expect(heatmap[0][8].requiredPph).toBeGreaterThan(1);
  });
});
