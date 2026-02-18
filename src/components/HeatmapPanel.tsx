import type { HeatmapCell } from '../utils/capacity';
import { DAYS, HOURS } from '../utils/constants';
import { utilizationColor } from '../utils/capacity';

interface HeatmapPanelProps {
  heatmap: HeatmapCell[][];
  dailyStats: { mdHours: number; mlpHours: number; avgRequiredPph: number }[];
}

export default function HeatmapPanel({ heatmap, dailyStats }: HeatmapPanelProps) {
  return (
    <section className="animate-fade-slide space-y-4">
      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <div className="grid min-w-[1200px] grid-cols-[120px_repeat(24,minmax(0,1fr))] text-xs">
          <div className="sticky left-0 z-10 bg-slate-900 p-2 font-semibold">Day / Hour</div>
          {HOURS.map((h) => (
            <div key={h} className="border-l border-slate-800 p-2 text-center text-slate-400">
              {h}
            </div>
          ))}
          {heatmap.map((dayRows, dayIdx) => (
            <div key={`row-${dayIdx}`} className="contents">
              <div key={`day-${dayIdx}`} className="sticky left-0 border-t border-slate-800 bg-slate-900 p-2 font-semibold">
                {DAYS[dayIdx]}
              </div>
              {dayRows.map((cell, hourIdx) => (
                <div
                  key={`${dayIdx}-${hourIdx}`}
                  className={`border-l border-t border-slate-800 p-2 text-center ${utilizationColor(cell.requiredPph)}`}
                  title={`Arrivals: ${cell.arrivals} | Capacity: ${cell.capacity.toFixed(2)} | Required PPH: ${cell.requiredPph.toFixed(2)}`}
                >
                  {cell.requiredPph.toFixed(2)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-7">
        {dailyStats.map((s, idx) => (
          <div key={DAYS[idx]} className="rounded-lg border border-slate-800 bg-slate-900 p-3 text-sm">
            <h3 className="font-semibold text-indigo-200">{DAYS[idx]}</h3>
            <p>Total MD Hours: {s.mdHours}</p>
            <p>Total MLP Hours: {s.mlpHours}</p>
            <p>Overall Avg PPH: {s.avgRequiredPph.toFixed(2)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
