import { useMemo, useState } from 'react';
import type { OptimizerSettings, ShiftBlock } from '../types';
import { DAYS, HOURS } from '../utils/constants';

interface Props {
  arrivals: number[][];
  applyShifts: (shifts: ShiftBlock[], mode: 'single' | 'week', dayIndex: number) => void;
}

export default function OptimizerPanel({ arrivals, applyShifts }: Props) {
  const [dayIndex, setDayIndex] = useState(0);
  const [settings, setSettings] = useState<OptimizerSettings>({
    targetRatio: 0.65,
    minShiftLength: 6,
    maxShiftLength: 12,
    targetUtilization: 1,
  });

  const suggestion = useMemo(() => {
    const day = arrivals[dayIndex];
    const peakHour = day.reduce((best, v, idx) => (v > day[best] ? idx : best), 0);
    const length = Math.min(settings.maxShiftLength, Math.max(settings.minShiftLength, 10));

    const mdCount = Math.max(1, Math.round((day[peakHour] / 2) * settings.targetRatio));
    const mlpCount = Math.max(1, Math.round(day[peakHour] / 2 - mdCount));

    const start = Math.max(0, peakHour - Math.floor(length / 2));
    const end = (start + length) % 24;

    const makeBlocks = (role: 'MD' | 'MLP', count: number): ShiftBlock[] =>
      Array.from({ length: count }, (_, idx) => ({
        id: crypto.randomUUID(),
        role,
        startHour: start,
        endHour: end,
        days: [dayIndex],
        label: `Opt ${role} ${idx + 1}`,
      }));

    return [...makeBlocks('MD', mdCount), ...makeBlocks('MLP', mlpCount)];
  }, [arrivals, dayIndex, settings]);

  return (
    <section className="animate-fade-slide rounded-lg border border-slate-800 bg-slate-900 p-4">
      <h2 className="text-lg font-semibold text-indigo-200">Shift Optimizer</h2>
      <p className="text-xs text-slate-400">Constraint-driven suggestions by target ratio and shift length bounds.</p>

      <div className="mt-3 grid gap-2 md:grid-cols-4">
        <label className="text-xs">Day<select value={dayIndex} onChange={(e) => setDayIndex(Number(e.target.value))} className="mt-1 w-full p-2">{DAYS.map((d, idx) => <option key={d} value={idx}>{d}</option>)}</select></label>
        <label className="text-xs">MD Ratio<input type="number" step="0.05" value={settings.targetRatio} onChange={(e) => setSettings({ ...settings, targetRatio: Number(e.target.value) })} className="mt-1 w-full p-2" /></label>
        <label className="text-xs">Min Shift<input type="number" value={settings.minShiftLength} onChange={(e) => setSettings({ ...settings, minShiftLength: Number(e.target.value) })} className="mt-1 w-full p-2" /></label>
        <label className="text-xs">Max Shift<input type="number" value={settings.maxShiftLength} onChange={(e) => setSettings({ ...settings, maxShiftLength: Number(e.target.value) })} className="mt-1 w-full p-2" /></label>
      </div>

      <div className="mt-4 rounded bg-slate-800 p-3 text-xs">
        <h3 className="font-semibold">Preview ({DAYS[dayIndex]})</h3>
        <p>Peak Hour: {HOURS[arrivals[dayIndex].reduce((best, v, idx) => (v > arrivals[dayIndex][best] ? idx : best), 0)]}:00</p>
        <ul className="mt-2 space-y-1">
          {suggestion.map((s) => (
            <li key={s.id}>{s.label}: {s.startHour}:00-{s.endHour}:00</li>
          ))}
        </ul>
      </div>

      <div className="mt-3 flex gap-2 text-xs">
        <button type="button" className="bg-indigo-600 px-3 py-2" onClick={() => applyShifts(suggestion, 'single', dayIndex)}>Apply to Selected Day</button>
        <button type="button" className="bg-slate-700 px-3 py-2" onClick={() => applyShifts(suggestion, 'week', dayIndex)}>Batch Apply Whole Week</button>
      </div>
    </section>
  );
}
