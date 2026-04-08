import Papa from 'papaparse';
import type { Flight } from '../types';

function parseYear(raw: string, prevYear: number | null): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return prevYear;

  // "1974", "1977" etc
  if (/^\d{4}$/.test(trimmed)) return parseInt(trimmed, 10);

  // "07.1999"
  const mmYYYY = trimmed.match(/^(\d{2})\.(\d{4})$/);
  if (mmYYYY) return parseInt(mmYYYY[2], 10);

  // "31.12.91" or "13.03.01"
  const ddMMYY = trimmed.match(/^\d{2}\.\d{2}\.(\d{2})$/);
  if (ddMMYY) {
    const yy = parseInt(ddMMYY[1], 10);
    return yy >= 70 ? 1900 + yy : 2000 + yy;
  }

  return prevYear;
}

function parseSegments(route: string): string[] {
  const parts = route
    .split(/\s*[;–]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  const codes: string[] = [];
  for (const part of parts) {
    const cleaned = part.replace(/\(.*?\)/g, '').trim();
    const token = cleaned.split(/[\s,]/)[0].trim();
    if (/^[A-Z]{3,4}$/.test(token)) {
      codes.push(token);
    }
  }
  return codes;
}

export async function loadFlights(): Promise<Flight[]> {
  const res = await fetch('/vluchten_overzicht.csv');
  const text = await res.text();

  return new Promise((resolve) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      complete(results) {
        let prevYear: number | null = null;
        const flights: Flight[] = [];

        for (let i = 0; i < results.data.length; i++) {
          const row = results.data[i] as Record<string, string>;
          const date = (row['Datum'] ?? '').trim();
          const route = (row['Traject'] ?? '').trim();
          if (!route) continue;

          const year = parseYear(date, prevYear);
          if (year !== null) prevYear = year;

          flights.push({
            id: crypto.randomUUID(),
            date,
            year,
            route,
            segments: parseSegments(route),
            rudy: parseInt(row['Rudy'], 10) || 0,
            kasper: parseInt(row['Kasper'], 10) || 0,
            eva: parseInt(row['Eva'], 10) || 0,
            henk: parseInt(row['Henk'], 10) || 0,
          });
        }

        resolve(flights);
      },
    });
  });
}
