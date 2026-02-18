import { useMemo, useState } from 'react';
import HeatmapPanel from './components/HeatmapPanel';
import OptimizerPanel from './components/OptimizerPanel';
import ShiftConfigPanel from './components/ShiftConfigPanel';
import Sidebar from './components/Sidebar';
import VolumePanel from './components/VolumePanel';
import type { ArrivalGrid, ProviderStandard, ShiftBlock } from './types';
import { computeDailyStats, computeHeatmap } from './utils/capacity';
import { DEFAULT_ARRIVALS, DEFAULT_STANDARDS } from './utils/constants';

const initialShifts: ShiftBlock[] = [
  { id: '1', role: 'MD', startHour: 7, endHour: 19, days: [0, 1, 2, 3, 4], label: 'MD Days' },
  { id: '2', role: 'MD', startHour: 19, endHour: 7, days: [0, 1, 2, 3, 4, 5, 6], label: 'MD Nights' },
  { id: '3', role: 'MLP', startHour: 11, endHour: 23, days: [0, 1, 2, 3, 4], label: 'MLP Swing' },
];

export default function App() {
  const [panel, setPanel] = useState('heatmap');
  const [arrivals, setArrivals] = useState<ArrivalGrid>(DEFAULT_ARRIVALS.map((d) => [...d]));
  const [baseline, setBaseline] = useState<ArrivalGrid>(DEFAULT_ARRIVALS.map((d) => [...d]));
  const [standards, setStandards] = useState<Record<'MD' | 'MLP', ProviderStandard>>(DEFAULT_STANDARDS);
  const [shifts, setShifts] = useState<ShiftBlock[]>(initialShifts);

  const heatmap = useMemo(() => computeHeatmap(arrivals, shifts, standards), [arrivals, shifts, standards]);
  const dailyStats = useMemo(() => computeDailyStats(heatmap, shifts), [heatmap, shifts]);

  const applyOptimization = (suggestion: ShiftBlock[], mode: 'single' | 'week', dayIndex: number) => {
    if (mode === 'single') {
      setShifts((prev) => [...prev.filter((s) => !s.days.includes(dayIndex)), ...suggestion]);
      return;
    }

    const expanded = Array.from({ length: 7 }, (_, day) =>
      suggestion.map((s) => ({ ...s, id: crypto.randomUUID(), days: [day], label: `${s.role} Batch ${day + 1}` })),
    ).flat();
    setShifts(expanded);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex">
        <Sidebar active={panel} onChange={setPanel} />
        <main className="flex-1 space-y-4 p-4">
          {panel === 'heatmap' && <HeatmapPanel heatmap={heatmap} dailyStats={dailyStats} />}

          {panel === 'shift' && (
            <ShiftConfigPanel
              shifts={shifts}
              onAddShift={(shift) => setShifts((prev) => [...prev, shift])}
              onLoadTemplate={(next) => setShifts(next.map((s) => ({ ...s, id: crypto.randomUUID() })))}
              standards={standards}
              onStandardsChange={(role, field, value) =>
                setStandards((prev) => ({ ...prev, [role]: { ...prev[role], [field]: value } }))
              }
            />
          )}

          {panel === 'volume' && (
            <VolumePanel arrivals={arrivals} setArrivals={setArrivals} baseline={baseline} setBaseline={setBaseline} />
          )}

          {panel === 'optimizer' && <OptimizerPanel arrivals={arrivals} applyShifts={applyOptimization} />}

          {panel === 'sensitivity' && (
            <section className="animate-fade-slide rounded-lg border border-slate-800 bg-slate-900 p-4 text-sm">
              <h2 className="text-lg font-semibold text-indigo-200">Sensitivity Settings</h2>
              <p className="text-slate-300">Use this panel to tune future what-if simulations (boarding spikes, acuity mix, LWBS impacts).</p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
