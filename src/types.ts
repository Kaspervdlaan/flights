export interface Flight {
  id: string;
  date: string;
  year: number | null;
  route: string;
  segments: string[];
  rudy: number;
  kasper: number;
  eva: number;
  henk: number;
}

export type Person = 'rudy' | 'kasper' | 'eva' | 'henk';

export const PEOPLE: { key: Person; label: string }[] = [
  { key: 'rudy', label: 'Rudy' },
  { key: 'kasper', label: 'Kasper' },
  { key: 'eva', label: 'Eva' },
  { key: 'henk', label: 'Henk' },
];

export interface Filters {
  year: number | null;
  person: Person | null;
  destination: string | null;
}

export type FlightAction =
  | { type: 'SET'; flights: Flight[] }
  | { type: 'ADD'; flight: Flight }
  | { type: 'EDIT'; flight: Flight }
  | { type: 'DELETE'; id: string };
