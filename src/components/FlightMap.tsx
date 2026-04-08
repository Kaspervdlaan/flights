import { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import landTopo from 'world-atlas/land-110m.json';
import type { Flight } from '../types';
import { airports } from '../data/airports';
import { latLngToXY, pathGenerator, MAP_W, MAP_H } from '../utils/mapProjection';

const land = feature(
  landTopo as unknown as Topology<{ land: GeometryCollection }>,
  (landTopo as unknown as Topology<{ land: GeometryCollection }>).objects.land
) as FeatureCollection<Geometry>;

const landPath = pathGenerator(land) ?? '';

const DEFAULT_VB = { x: 0, y: 0, w: MAP_W, h: MAP_H };
const MIN_W = 5;
const ZOOM_FACTOR = 0.85;

interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Props {
  flight: Flight | null;
}

export function FlightMap({ flight }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [vb, setVb] = useState<ViewBox>(DEFAULT_VB);
  const dragging = useRef(false);
  const dragStart = useRef({ mx: 0, my: 0, vbx: 0, vby: 0 });

  const pathData = useMemo(() => {
    if (!flight) return null;

    const points = flight.segments
      .map((code) => {
        const a = airports[code];
        if (!a) return null;
        const pt = latLngToXY(a.lat, a.lng);
        if (!pt) return null;
        return { code, ...pt, name: a.name };
      })
      .filter(Boolean) as { code: string; x: number; y: number; name: string }[];

    if (points.length < 2) return null;
    return points;
  }, [flight]);

  // Auto-fit when a flight is selected
  useEffect(() => {
    if (!pathData) {
      setVb(DEFAULT_VB);
      return;
    }
    const xs = pathData.map((p) => p.x);
    const ys = pathData.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const bw = maxX - minX || 60;
    const bh = maxY - minY || 40;
    const pad = Math.max(bw, bh) * 0.35;
    const aspect = MAP_W / MAP_H;

    let w = bw + pad * 2;
    let h = bh + pad * 2;
    if (w / h > aspect) {
      h = w / aspect;
    } else {
      w = h * aspect;
    }

    // Don't zoom in more than MIN_W
    w = Math.max(w, MIN_W);
    h = w / aspect;

    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    setVb({ x: cx - w / 2, y: cy - h / 2, w, h });
  }, [pathData]);

  const screenToSvg = useCallback(
    (clientX: number, clientY: number) => {
      const el = svgRef.current;
      if (!el) return { sx: 0, sy: 0 };
      const rect = el.getBoundingClientRect();
      const sx = vb.x + ((clientX - rect.left) / rect.width) * vb.w;
      const sy = vb.y + ((clientY - rect.top) / rect.height) * vb.h;
      return { sx, sy };
    },
    [vb]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1 / ZOOM_FACTOR : ZOOM_FACTOR;
      const { sx, sy } = screenToSvg(e.clientX, e.clientY);

      setVb((prev) => {
        let nw = prev.w * factor;
        let nh = prev.h * factor;
        if (nw > MAP_W) {
          nw = MAP_W;
          nh = MAP_H;
        }
        if (nw < MIN_W) {
          nw = MIN_W;
          nh = MIN_W * (MAP_H / MAP_W);
        }

        const rx = (sx - prev.x) / prev.w;
        const ry = (sy - prev.y) / prev.h;
        return { x: sx - rx * nw, y: sy - ry * nh, w: nw, h: nh };
      });
    },
    [screenToSvg]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      dragging.current = true;
      dragStart.current = { mx: e.clientX, my: e.clientY, vbx: vb.x, vby: vb.y };
    },
    [vb]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging.current) return;
      const el = svgRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = ((e.clientX - dragStart.current.mx) / rect.width) * vb.w;
      const dy = ((e.clientY - dragStart.current.my) / rect.height) * vb.h;
      setVb((prev) => ({
        ...prev,
        x: dragStart.current.vbx - dx,
        y: dragStart.current.vby - dy,
      }));
    },
    [vb]
  );

  const handleMouseUp = useCallback(() => {
    dragging.current = false;
  }, []);

  const handleDoubleClick = useCallback(() => {
    setVb(DEFAULT_VB);
  }, []);

  const zoomIn = useCallback(() => {
    setVb((prev) => {
      const nw = Math.max(prev.w * ZOOM_FACTOR, MIN_W);
      const nh = nw * (MAP_H / MAP_W);
      const cx = prev.x + prev.w / 2;
      const cy = prev.y + prev.h / 2;
      return { x: cx - nw / 2, y: cy - nh / 2, w: nw, h: nh };
    });
  }, []);

  const zoomOut = useCallback(() => {
    setVb((prev) => {
      const nw = Math.min(prev.w / ZOOM_FACTOR, MAP_W);
      const nh = nw * (MAP_H / MAP_W);
      const cx = prev.x + prev.w / 2;
      const cy = prev.y + prev.h / 2;
      return { x: cx - nw / 2, y: cy - nh / 2, w: nw, h: nh };
    });
  }, []);

  const resetZoom = useCallback(() => setVb(DEFAULT_VB), []);

  const scale = vb.w / MAP_W;

  return (
    <div className="relative w-full h-full bg-surface-secondary overflow-hidden select-none">
      <svg
        ref={svgRef}
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        style={{ cursor: dragging.current ? 'grabbing' : 'grab' }}
      >
        <rect
          x={-500}
          y={-500}
          width={MAP_W + 1000}
          height={MAP_H + 1000}
          className="fill-[var(--color-map-ocean)]"
        />

        <path
          d={landPath}
          className="fill-surface-tertiary stroke-border"
          strokeWidth={0.5 * scale}
        />

        {pathData?.map((pt, i) => {
          if (i === 0) return null;
          const prev = pathData[i - 1];
          const midX = (prev.x + pt.x) / 2;
          const midY = Math.min(prev.y, pt.y) - 20 * scale;
          return (
            <path
              key={i}
              d={`M ${prev.x} ${prev.y} Q ${midX} ${midY} ${pt.x} ${pt.y}`}
              fill="none"
              stroke="var(--color-flight)"
              strokeWidth={1.5 * scale}
              strokeLinecap="round"
              opacity="0.85"
            />
          );
        })}

        {pathData?.map((pt) => (
          <g key={pt.code + pt.x}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={3 * scale}
              fill="var(--color-flight)"
              stroke="var(--color-flight-ring)"
              strokeWidth={1 * scale}
            />
            <text
              x={pt.x}
              y={pt.y - 6 * scale}
              textAnchor="middle"
              className="fill-text-primary"
              fontSize={7 * scale}
              fontWeight="bold"
              stroke="var(--color-surface)"
              strokeWidth={2 * scale}
              paintOrder="stroke"
            >
              {pt.code}
            </text>
          </g>
        ))}

        {!pathData && (
          <text
            x={MAP_W / 2}
            y={MAP_H / 2}
            textAnchor="middle"
            className="fill-text-tertiary"
            fontSize="14"
          >
            Select a flight to view its path
          </text>
        )}
      </svg>

      {/* Zoom controls */}
      <div className="absolute top-3 right-3 flex flex-col gap-1">
        <button
          onClick={zoomIn}
          className="w-8 h-8 rounded-lg bg-surface border border-border text-text-primary
                     hover:bg-surface-secondary flex items-center justify-center text-lg
                     font-bold leading-none cursor-pointer transition-colors"
          title="Zoom in"
        >
          +
        </button>
        <button
          onClick={zoomOut}
          className="w-8 h-8 rounded-lg bg-surface border border-border text-text-primary
                     hover:bg-surface-secondary flex items-center justify-center text-lg
                     font-bold leading-none cursor-pointer transition-colors"
          title="Zoom out"
        >
          −
        </button>
        <button
          onClick={resetZoom}
          className="w-8 h-8 rounded-lg bg-surface border border-border text-text-secondary
                     hover:bg-surface-secondary flex items-center justify-center text-xs
                     cursor-pointer transition-colors"
          title="Reset zoom"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}
