import type { ArrivalGrid, ProviderStandard } from '../types';

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

export const DEFAULT_STANDARDS: Record<'MD' | 'MLP', ProviderStandard> = {
  MD: {
    basePph: 1.8,
    burstPph: 2.4,
    rampStartHours: 2,
    rampEndHours: 2,
    startFactor: 1.25,
    endFactor: 0.5,
  },
  MLP: {
    basePph: 1.3,
    burstPph: 1.8,
    rampStartHours: 2,
    rampEndHours: 2,
    startFactor: 1.1,
    endFactor: 0.6,
  },
};

export const buildEmptyGrid = (seed = 0): ArrivalGrid =>
  Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => seed));

export const DEFAULT_ARRIVALS: ArrivalGrid = Array.from({ length: 7 }, (_, day) =>
  Array.from({ length: 24 }, (_, hour) => {
    const peakBoost = hour >= 10 && hour <= 20 ? 8 : 0;
    const overnight = hour <= 5 ? -4 : 0;
    return Math.max(2, 12 + peakBoost + overnight + (day >= 5 ? 3 : 0));
  }),
);

export const ARRIVAL_PRESETS: Record<string, ArrivalGrid> = {
  'Standard Peak': DEFAULT_ARRIVALS,
  'Night Heavy': Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, (_, hour) => (hour <= 6 || hour >= 20 ? 19 : 8)),
  ),
  'Weekend Surge': Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 24 }, (_, hour) => {
      const base = hour >= 9 && hour <= 22 ? 15 : 7;
      return day >= 5 ? base + 9 : base;
    }),
  ),
};
