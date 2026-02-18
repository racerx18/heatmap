import type { ArrivalGrid, ProviderStandard, ShiftBlock } from '../types';

const shiftLength = (shift: ShiftBlock): number =>
  shift.endHour > shift.startHour ? shift.endHour - shift.startHour : 24 - shift.startHour + shift.endHour;

const includesHour = (shift: ShiftBlock, hour: number): boolean => {
  if (shift.startHour < shift.endHour) {
    return hour >= shift.startHour && hour < shift.endHour;
  }
  return hour >= shift.startHour || hour < shift.endHour;
};

const hourIndexInShift = (shift: ShiftBlock, hour: number): number => {
  if (!includesHour(shift, hour)) {
    return -1;
  }
  if (hour >= shift.startHour) {
    return hour - shift.startHour;
  }
  return 24 - shift.startHour + hour;
};

export const rampFactorForHour = (shift: ShiftBlock, standard: ProviderStandard, hour: number): number => {
  const idx = hourIndexInShift(shift, hour);
  if (idx < 0) {
    return 0;
  }
  const length = shiftLength(shift);
  if (idx < standard.rampStartHours) {
    return standard.startFactor;
  }
  if (idx >= length - standard.rampEndHours) {
    return standard.endFactor;
  }
  return 1;
};

export interface HeatmapCell {
  capacity: number;
  arrivals: number;
  requiredPph: number;
}

export const computeHeatmap = (
  arrivals: ArrivalGrid,
  shifts: ShiftBlock[],
  standards: Record<'MD' | 'MLP', ProviderStandard>,
): HeatmapCell[][] =>
  arrivals.map((dayArrivals, day) =>
    dayArrivals.map((arrival, hour) => {
      const capacity = shifts
        .filter((s) => s.days.includes(day) && includesHour(s, hour))
        .reduce((sum, shift) => {
          const std = standards[shift.role];
          const factor = rampFactorForHour(shift, std, hour);
          return sum + std.basePph * factor;
        }, 0);

      const requiredPph = capacity > 0 ? arrival / capacity : arrival;
      return { capacity, arrivals: arrival, requiredPph };
    }),
  );

export const computeDailyStats = (heatmap: HeatmapCell[][], shifts: ShiftBlock[]) =>
  heatmap.map((dayData, day) => {
    const mdHours = shifts
      .filter((s) => s.days.includes(day) && s.role === 'MD')
      .reduce((sum, shift) => sum + shiftLength(shift), 0);

    const mlpHours = shifts
      .filter((s) => s.days.includes(day) && s.role === 'MLP')
      .reduce((sum, shift) => sum + shiftLength(shift), 0);

    const avgRequiredPph = dayData.reduce((sum, h) => sum + h.requiredPph, 0) / 24;
    return { mdHours, mlpHours, avgRequiredPph };
  });

export const utilizationColor = (requiredPph: number): string => {
  if (requiredPph <= 0.85) return 'bg-emerald-600/80';
  if (requiredPph <= 1.05) return 'bg-blue-600/80';
  if (requiredPph <= 1.25) return 'bg-orange-500/80';
  return 'bg-red-600/90';
};
