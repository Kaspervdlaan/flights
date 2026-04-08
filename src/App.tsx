import { useEffect, useMemo, useReducer, useState } from 'react';
import type { Flight, Filters, FlightAction } from './types';
import { loadFlights } from './utils/parseCsv';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { FlightTable } from './components/FlightTable';
import { FlightMap } from './components/FlightMap';
import { FlightModal } from './components/FlightModal';

function flightReducer(state: Flight[], action: FlightAction): Flight[] {
  switch (action.type) {
    case 'SET':
      return action.flights;
    case 'ADD':
      return [...state, action.flight];
    case 'EDIT':
      return state.map((f) => (f.id === action.flight.id ? action.flight : f));
    case 'DELETE':
      return state.filter((f) => f.id !== action.id);
  }
}

export default function App() {
  const [flights, dispatch] = useReducer(flightReducer, []);
  const [filters, setFilters] = useState<Filters>({ year: null, person: null, destination: null });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalFlight, setModalFlight] = useState<Flight | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFlights().then((data) => {
      dispatch({ type: 'SET', flights: data });
      setLoading(false);
    });
  }, []);

  const years = useMemo(() => {
    const set = new Set<number>();
    flights.forEach((f) => { if (f.year) set.add(f.year); });
    return [...set].sort((a, b) => a - b);
  }, [flights]);

  const destinations = useMemo(() => {
    const set = new Set<string>();
    flights.forEach((f) => f.segments.forEach((s) => set.add(s)));
    return [...set].sort();
  }, [flights]);

  const filtered = useMemo(() => {
    return flights.filter((f) => {
      if (filters.year && f.year !== filters.year) return false;
      if (filters.person && f[filters.person] === 0) return false;
      if (filters.destination && !f.segments.includes(filters.destination)) return false;
      return true;
    });
  }, [flights, filters]);

  const selectedFlight = useMemo(
    () => flights.find((f) => f.id === selectedId) ?? null,
    [flights, selectedId]
  );

  const handleSave = (flight: Flight) => {
    const exists = flights.some((f) => f.id === flight.id);
    dispatch(exists ? { type: 'EDIT', flight } : { type: 'ADD', flight });
    setModalFlight(undefined);
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE', id });
    if (selectedId === id) setSelectedId(null);
  };

  if (loading) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-surface flex items-center justify-center text-text-secondary">
          Loading flights...
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="h-screen bg-surface flex flex-col overflow-hidden">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          {/* Left panel: filters + table */}
          <div className="w-[45%] flex flex-col border-r border-border overflow-hidden">
            <FilterBar
              filters={filters}
              onChange={setFilters}
              years={years}
              destinations={destinations}
            />
            <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-surface">
              <span className="text-sm text-text-secondary">
                {filtered.length} flight{filtered.length !== 1 ? 's' : ''}
              </span>
              <button
                onClick={() => setModalFlight(null)}
                className="px-4 py-1.5 rounded-lg text-sm font-medium bg-accent text-white
                           hover:bg-accent-hover transition-colors cursor-pointer"
              >
                + Add flight
              </button>
            </div>
            <FlightTable
              flights={filtered}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onEdit={(f) => setModalFlight(f)}
              onDelete={handleDelete}
            />
          </div>
          {/* Right panel: map */}
          <div className="w-[55%] flex items-center justify-center bg-surface-secondary overflow-hidden">
            <FlightMap flight={selectedFlight} />
          </div>
        </div>
        {modalFlight !== undefined && (
          <FlightModal
            flight={modalFlight}
            onSave={handleSave}
            onClose={() => setModalFlight(undefined)}
          />
        )}
      </div>
    </ThemeProvider>
  );
}
