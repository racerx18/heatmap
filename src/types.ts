export type Role = 'MD' | 'MLP';

export interface ProviderStandard {
  basePph: number;
  burstPph: number;
  rampStartHours: number;
  rampEndHours: number;
  startFactor: number;
  endFactor: number;
}

export interface ShiftBlock {
  id: string;
  role: Role;
  startHour: number;
  endHour: number;
  days: number[];
  label: string;
}

export interface ShiftTemplate {
  name: string;
  shifts: ShiftBlock[];
}

export type ArrivalGrid = number[][];

export interface OptimizerSettings {
  targetRatio: number;
  minShiftLength: number;
  maxShiftLength: number;
  targetUtilization: number;
}
