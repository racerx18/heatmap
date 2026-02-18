import { useMemo, useState } from 'react';
import type { ProviderStandard, ShiftBlock, ShiftTemplate } from '../types';
import { DAYS } from '../utils/constants';

interface Props {
  shifts: ShiftBlock[];
  onAddShift: (shift: ShiftBlock) => void;
  onLoadTemplate: (shifts: ShiftBlock[]) => void;
  standards: Record<'MD' | 'MLP', ProviderStandard>;
  onStandardsChange: (role: 'MD' | 'MLP', field: keyof ProviderStandard, value: number) => void;
}

const defaultForm: Omit<ShiftBlock, 'id'> = {
  role: 'MD',
  startHour: 7,
  endHour: 17,
  days: [0, 1, 2, 3, 4],
  label: 'Day Shift',
};

export default function ShiftConfigPanel({
  shifts,
  onAddShift,
  onLoadTemplate,
  standards,
  onStandardsChange,
}: Props) {
  const [form, setForm] = useState(defaultForm);
  const [templates, setTemplates] = useState<ShiftTemplate[]>([]);
  const [templateName, setTemplateName] = useState('');

  const addShift = () => onAddShift({ ...form, id: crypto.randomUUID() });

  const grouped = useMemo(() => ({ MD: shifts.filter((s) => s.role === 'MD'), MLP: shifts.filter((s) => s.role === 'MLP') }), [shifts]);

  return (
    <section className="animate-fade-slide grid gap-4 xl:grid-cols-2">
      <div className="space-y-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
        <h2 className="text-lg font-semibold text-indigo-200">Shift Blocks</h2>
        <div className="grid gap-2 md:grid-cols-2">
          <label className="text-xs">Label<input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="mt-1 w-full p-2" /></label>
          <label className="text-xs">Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'MD' | 'MLP' })} className="mt-1 w-full p-2"><option>MD</option><option>MLP</option></select></label>
          <label className="text-xs">Start Hour<input type="number" min={0} max={23} value={form.startHour} onChange={(e) => setForm({ ...form, startHour: Number(e.target.value) })} className="mt-1 w-full p-2" /></label>
          <label className="text-xs">End Hour<input type="number" min={0} max={23} value={form.endHour} onChange={(e) => setForm({ ...form, endHour: Number(e.target.value) })} className="mt-1 w-full p-2" /></label>
        </div>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((d, idx) => (
            <button
              key={d}
              type="button"
              className={`px-2 py-1 text-xs ${form.days.includes(idx) ? 'bg-indigo-600/40' : 'bg-slate-800'}`}
              onClick={() =>
                setForm({
                  ...form,
                  days: form.days.includes(idx) ? form.days.filter((x) => x !== idx) : [...form.days, idx].sort((a, b) => a - b),
                })
              }
            >
              {d}
            </button>
          ))}
        </div>
        <button type="button" onClick={addShift} className="bg-indigo-600 px-3 py-2 text-sm font-semibold">Add Shift</button>

        <div>
          <h3 className="mb-2 text-sm font-semibold">Current Pattern</h3>
          <ul className="space-y-1 text-xs">
            {shifts.map((s) => (
              <li key={s.id} className="rounded bg-slate-800 p-2">
                {s.label} · {s.role} · {s.startHour}:00-{s.endHour}:00 · {s.days.map((d) => DAYS[d]).join(', ')}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-slate-800 pt-3">
          <h3 className="text-sm font-semibold">Template Library</h3>
          <div className="mt-2 flex gap-2">
            <input value={templateName} onChange={(e) => setTemplateName(e.target.value)} className="w-full p-2 text-xs" placeholder="Template name" />
            <button
              type="button"
              className="bg-slate-700 px-2 text-xs"
              onClick={() => {
                if (!templateName.trim()) return;
                setTemplates([...templates, { name: templateName, shifts }]);
                setTemplateName('');
              }}
            >
              Save
            </button>
          </div>
          <div className="mt-2 space-y-1">
            {templates.map((template) => (
              <button key={template.name} type="button" onClick={() => onLoadTemplate(template.shifts)} className="block w-full bg-slate-800 p-2 text-left text-xs">
                Load: {template.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
        <h2 className="text-lg font-semibold text-indigo-200">Global Standards</h2>
        {(['MD', 'MLP'] as const).map((role) => (
          <div key={role} className="rounded border border-slate-700 p-3">
            <h3 className="mb-2 font-semibold">{role}</h3>
            <div className="grid gap-2 md:grid-cols-2">
              {Object.entries(standards[role]).map(([key, value]) => (
                <label key={key} className="text-xs capitalize">
                  {key}
                  <input
                    type="number"
                    step="0.05"
                    value={value}
                    onChange={(e) => onStandardsChange(role, key as keyof ProviderStandard, Number(e.target.value))}
                    className="mt-1 w-full p-2"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded bg-slate-800 p-2">MD Shift Count: {grouped.MD.length}</div>
          <div className="rounded bg-slate-800 p-2">MLP Shift Count: {grouped.MLP.length}</div>
        </div>
      </div>
    </section>
  );
}
