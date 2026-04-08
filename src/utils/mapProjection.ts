import { geoNaturalEarth1, geoPath } from 'd3-geo';

export const MAP_W = 960;
export const MAP_H = 500;

export const projection = geoNaturalEarth1()
  .translate([MAP_W / 2, MAP_H / 2])
  .scale(153);

export const pathGenerator = geoPath(projection);

export function latLngToXY(
  lat: number,
  lng: number
): { x: number; y: number } | null {
  const p = projection([lng, lat]);
  if (!p) return null;
  return { x: p[0], y: p[1] };
}
