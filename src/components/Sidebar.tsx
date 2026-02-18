import { Activity, CalendarClock, Brain, SlidersHorizontal, Factory } from 'lucide-react';

const navItems = [
  { key: 'heatmap', icon: Activity, label: 'Heatmap' },
  { key: 'shift', icon: CalendarClock, label: 'Shift Config' },
  { key: 'volume', icon: Brain, label: 'Volume' },
  { key: 'optimizer', icon: Factory, label: 'Optimizer' },
  { key: 'sensitivity', icon: SlidersHorizontal, label: 'Sensitivity' },
] as const;

interface SidebarProps {
  active: string;
  onChange: (panel: string) => void;
}

export default function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside className="sticky top-0 h-screen w-56 border-r border-slate-800 bg-slate-950/95 p-4">
      <h1 className="mb-6 text-sm font-semibold uppercase tracking-widest text-indigo-300">ER Optimizer Pro</h1>
      <nav className="space-y-2">
        {navItems.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition ${
              active === key ? 'bg-indigo-600/30 text-indigo-100' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
