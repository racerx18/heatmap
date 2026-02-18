import { useState } from 'react';
import type { ArrivalGrid } from '../types';
import { ARRIVAL_PRESETS, DAYS, HOURS } from '../utils/constants';
import { parseVolumeWithGemini } from '../services/geminiParser';

interface Props {
  arrivals: ArrivalGrid;
  setArrivals: (grid: ArrivalGrid) => void;
  baseline: ArrivalGrid;
  setBaseline: (grid: ArrivalGrid) => void;
}

export default function VolumePanel({ arrivals, setArrivals, baseline, setBaseline }: Props) {
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState('');

  const scaleAll = (factor: number) => {
    setArrivals(arrivals.map((day) => day.map((v) => Math.round(v * factor))));
  };

  return (
    <section className="animate-fade-slide space-y-4">
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
        <h2 className="text-lg font-semibold text-indigo-200">Volume & Demand</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {Object.entries(ARRIVAL_PRESETS).map(([name, grid]) => (
            <button key={name} type="button" className="bg-slate-800 px-3 py-2" onClick={() => setArrivals(grid.map((d) => [...d]))}>
              {name}
            </button>
          ))}
          <button type="button" className="bg-slate-800 px-3 py-2" onClick={() => scaleAll(1.1)}>+10% Daily Scale</button>
          <button type="button" className="bg-slate-800 px-3 py-2" onClick={() => scaleAll(0.9)}>-10% Daily Scale</button>
          <button type="button" className="bg-indigo-700 px-3 py-2" onClick={() => setBaseline(arrivals.map((d) => [...d]))}>Set as Baseline</button>
          <button type="button" className="bg-slate-700 px-3 py-2" onClick={() => setArrivals(baseline.map((d) => [...d]))}>Reset to Baseline</button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="min-w-[1000px] w-full text-xs">
          <thead className="bg-slate-900">
            <tr>
              <th className="p-2">Day</th>
              {HOURS.map((h) => <th key={h} className="p-2">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {arrivals.map((day, di) => (
              <tr key={DAYS[di]} className="border-t border-slate-800">
                <td className="p-2 font-semibold">{DAYS[di]}</td>
                {day.map((value, hi) => (
                  <td key={`${di}-${hi}`} className="p-1">
                    <input
                      type="number"
                      value={value}
                      onChange={(e) => {
                        const next = arrivals.map((d) => [...d]);
                        next[di][hi] = Number(e.target.value);
                        setArrivals(next);
                      }}
                      className="w-14 p-1"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
        <h3 className="font-semibold">AI Parsing (Gemini 3 Flash Preview)</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <input value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Gemini API key" className="w-64 p-2" />
          <input
            type="file"
            accept=".pdf,.csv,image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file || !apiKey) return;
              try {
                setStatus('Parsing with Gemini...');
                const parsed = await parseVolumeWithGemini(file, apiKey);
                setArrivals(parsed);
                setStatus('Parsed and loaded successfully.');
              } catch (error) {
                setStatus(`Parse failed: ${(error as Error).message}`);
              }
            }}
          />
          <span className="text-slate-400">{status}</span>
        </div>
      </div>
    </section>
  );
}
