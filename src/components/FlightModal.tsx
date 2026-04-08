import { useState, useEffect } from 'react';
import type { Flight } from '../types';

interface Props {
  flight: Flight | null;
  onSave: (flight: Flight) => void;
  onClose: () => void;
}

const empty: Flight = {
  id: '',
  date: '',
  year: null,
  route: '',
  segments: [],
  rudy: 0,
  kasper: 0,
  eva: 0,
  henk: 0,
};

function parseSegments(route: string): string[] {
  return route
    .split(/\s*[;–]\s*/)
    .map((s) => s.replace(/\(.*?\)/g, '').trim().split(/[\s,]/)[0].trim())
    .filter((t) => /^[A-Z]{3,4}$/.test(t));
}

function parseYearFromDate(date: string): number | null {
  const d = date.trim();
  if (!d) return null;
  if (/^\d{4}$/.test(d)) return parseInt(d, 10);
  const mmYYYY = d.match(/^(\d{2})\.(\d{4})$/);
  if (mmYYYY) return parseInt(mmYYYY[2], 10);
  const ddMMYY = d.match(/^\d{2}\.\d{2}\.(\d{2})$/);
  if (ddMMYY) {
    const yy = parseInt(ddMMYY[1], 10);
    return yy >= 70 ? 1900 + yy : 2000 + yy;
  }
  return null;
}

export function FlightModal({ flight, onSave, onClose }: Props) {
  const isEdit = flight !== null && flight.id !== '';
  const [form, setForm] = useState<Flight>(flight ?? { ...empty, id: crypto.randomUUID() });

  useEffect(() => {
    if (flight) setForm(flight);
    else setForm({ ...empty, id: crypto.randomUUID() });
  }, [flight]);

  const inputClass =
    'w-full px-3 py-2 rounded-lg text-sm bg-surface border border-border ' +
    'text-text-primary focus:outline-none focus:ring-2 focus:ring-accent';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      year: parseYearFromDate(form.date),
      segments: parseSegments(form.route),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-surface-secondary border border-border rounded-xl p-6 w-full max-w-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold text-text-primary mb-4">
          {isEdit ? 'Edit Flight' : 'Add Flight'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Date</label>
            <input
              className={inputClass}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              placeholder="e.g. 31.12.91 or 2024"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Route</label>
            <input
              className={inputClass}
              value={form.route}
              onChange={(e) => setForm({ ...form, route: e.target.value })}
              placeholder="e.g. AMS – BCN – AMS"
              required
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {(['rudy', 'kasper', 'eva', 'henk'] as const).map((p) => (
              <div key={p}>
                <label className="block text-xs font-medium text-text-secondary mb-1 capitalize">
                  {p}
                </label>
                <input
                  type="number"
                  min={0}
                  className={inputClass}
                  value={form[p]}
                  onChange={(e) => setForm({ ...form, [p]: parseInt(e.target.value, 10) || 0 })}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-border
                         text-text-secondary hover:text-text-primary bg-surface transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-accent text-white
                         hover:bg-accent-hover transition-colors cursor-pointer"
            >
              {isEdit ? 'Save' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
