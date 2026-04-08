import type { Filters, Person } from '../types';
import { PEOPLE } from '../types';

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  years: number[];
  destinations: string[];
}

export function FilterBar({ filters, onChange, years, destinations }: Props) {
  const selectClass =
    'px-3 py-2 rounded-lg text-sm bg-surface-secondary border border-border ' +
    'text-text-primary focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer';

  return (
    <div className="flex flex-wrap gap-3 px-6 py-4 border-b border-border bg-surface">
      <select
        className={selectClass}
        value={filters.year ?? ''}
        onChange={(e) =>
          onChange({ ...filters, year: e.target.value ? Number(e.target.value) : null })
        }
      >
        <option value="">All years</option>
        {years.map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>

      <select
        className={selectClass}
        value={filters.person ?? ''}
        onChange={(e) =>
          onChange({ ...filters, person: (e.target.value || null) as Person | null })
        }
      >
        <option value="">All people</option>
        {PEOPLE.map((p) => (
          <option key={p.key} value={p.key}>{p.label}</option>
        ))}
      </select>

      <select
        className={selectClass}
        value={filters.destination ?? ''}
        onChange={(e) =>
          onChange({ ...filters, destination: e.target.value || null })
        }
      >
        <option value="">All destinations</option>
        {destinations.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>

      {(filters.year || filters.person || filters.destination) && (
        <button
          onClick={() => onChange({ year: null, person: null, destination: null })}
          className="px-3 py-2 rounded-lg text-sm font-medium text-danger hover:text-danger-hover
                     border border-border bg-surface-secondary transition-colors cursor-pointer"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
