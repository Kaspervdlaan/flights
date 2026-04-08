import type { Flight } from '../types';
import { airports } from '../data/airports';

interface Props {
  flights: Flight[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onEdit: (flight: Flight) => void;
  onDelete: (id: string) => void;
}

function ClickableRoute({ route, segments }: { route: string; segments: string[] }) {
  const parts: { text: string; code: string | null }[] = [];
  let remaining = route;

  for (const code of segments) {
    const idx = remaining.indexOf(code);
    if (idx === -1) continue;
    if (idx > 0) {
      parts.push({ text: remaining.slice(0, idx), code: null });
    }
    parts.push({ text: code, code });
    remaining = remaining.slice(idx + code.length);
  }
  if (remaining) {
    parts.push({ text: remaining, code: null });
  }

  return (
    <span>
      {parts.map((p, i) =>
        p.code ? (
          <button
            key={i}
            className="text-flight hover:underline font-medium cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              const airport = airports[p.code!];
              console.log({
                code: p.code,
                name: airport?.name ?? 'Unknown',
                coordinates: airport
                  ? { lat: airport.lat, lng: airport.lng }
                  : null,
              });
            }}
          >
            {p.text}
          </button>
        ) : (
          <span key={i}>{p.text}</span>
        )
      )}
    </span>
  );
}

export function FlightTable({ flights, selectedId, onSelect, onEdit, onDelete }: Props) {
  if (flights.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-text-tertiary py-20">
        No flights found.
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto">
      <table className="w-full text-sm text-left">
        <thead className="sticky top-0 bg-surface-secondary text-text-secondary text-xs uppercase tracking-wider">
          <tr>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Route</th>
            <th className="px-4 py-3 font-medium text-center">Rudy</th>
            <th className="px-4 py-3 font-medium text-center">Kasper</th>
            <th className="px-4 py-3 font-medium text-center">Eva</th>
            <th className="px-4 py-3 font-medium text-center">Henk</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {flights.map((f) => (
            <tr
              key={f.id}
              onClick={() => onSelect(f.id)}
              className={`border-b border-border cursor-pointer transition-colors hover:bg-surface-secondary
                ${selectedId === f.id ? 'bg-surface-tertiary' : ''}`}
            >
              <td className="px-4 py-2.5 text-text-secondary whitespace-nowrap">
                {f.date || f.year || '—'}
              </td>
              <td className="px-4 py-2.5 text-text-primary">
                <ClickableRoute route={f.route} segments={f.segments} />
              </td>
              <td className="px-4 py-2.5 text-center text-text-secondary">{f.rudy || ''}</td>
              <td className="px-4 py-2.5 text-center text-text-secondary">{f.kasper || ''}</td>
              <td className="px-4 py-2.5 text-center text-text-secondary">{f.eva || ''}</td>
              <td className="px-4 py-2.5 text-center text-text-secondary">{f.henk || ''}</td>
              <td className="px-4 py-2.5 text-right whitespace-nowrap">
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit(f); }}
                  className="text-text-tertiary hover:text-accent transition-colors mr-2 cursor-pointer"
                  title="Edit"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 inline" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(f.id); }}
                  className="text-text-tertiary hover:text-danger transition-colors cursor-pointer"
                  title="Delete"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 inline" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
