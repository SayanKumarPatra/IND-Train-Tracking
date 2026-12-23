import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Layers, Maximize2, Minus, Plus, Train } from 'lucide-react';
import { APP_CONFIG } from '@/src/config/app.config';
import { useApp } from '@/src/contexts/AppContext';
import type { CameraMode, LiveTrainStatus } from '@/src/types/railway';
import {
  INDIA_OUTLINE_COORDS,
  interpolateAlongRoute,
  projectToSvg,
} from '@/src/utils/indiaGeo';

interface IndiaRailwayMapProps {
  selectedTrain: LiveTrainStatus;
  allTrains: LiveTrainStatus[];
  onSelectTrain?: (trainNumber: string) => void;
  cameraMode: CameraMode;
  onCameraModeChange?: (mode: CameraMode) => void;
  progressOverride?: number;
  compact?: boolean;
}

const SVG_W = 680;
const SVG_H = 540;

export const IndiaRailwayMap: React.FC<IndiaRailwayMapProps> = ({
  selectedTrain,
  allTrains,
  onSelectTrain,
  cameraMode,
  onCameraModeChange,
  progressOverride,
  compact = false,
}) => {
  const { t, preferences } = useApp();
  const hasStyleUrl = Boolean(APP_CONFIG.map.styleUrl.trim());
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const [mapLibreFailed, setMapLibreFailed] = useState(false);

  // Pan & zoom state for built-in India schematic map fallback
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  // Interpolated position of selected train
  const effectiveProgress =
    typeof progressOverride === 'number'
      ? progressOverride
      : selectedTrain.progressPercent / 100;

  const livePos = useMemo(
    () => interpolateAlongRoute(selectedTrain.route, effectiveProgress),
    [selectedTrain.route, effectiveProgress]
  );

  // Real MapLibre GL JS mount ONLY when VITE_MAPLIBRE_STYLE_URL is explicitly configured
  useEffect(() => {
    if (!hasStyleUrl || !mapContainerRef.current) return;
    try {
      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: APP_CONFIG.map.styleUrl,
        center: [livePos.coordinates.lng, livePos.coordinates.lat],
        zoom: compact ? 4.2 : 5.4,
        pitch: cameraMode === 'isometric' ? 50 : 0,
        bearing: cameraMode === 'isometric' ? -15 : 0,
      });

      map.addControl(new maplibregl.NavigationControl(), 'top-right');
      map.on('error', () => setMapLibreFailed(true));
      map.on('load', () => {
        const lineCoords = selectedTrain.route.map((s) => [s.coordinates.lng, s.coordinates.lat]);
        map.addSource('active-route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: lineCoords },
          },
        });
        map.addLayer({
          id: 'active-route-line',
          type: 'line',
          source: 'active-route',
          paint: {
            'line-color': '#F07818',
            'line-width': 4,
          },
        });
        selectedTrain.route.forEach((stop) => {
          new maplibregl.Marker({ color: '#292929' })
            .setLngLat([stop.coordinates.lng, stop.coordinates.lat])
            .setPopup(new maplibregl.Popup().setText(`${stop.stationName} (${stop.stationCode})`))
            .addTo(map);
        });
        new maplibregl.Marker({ color: '#F07818' })
          .setLngLat([livePos.coordinates.lng, livePos.coordinates.lat])
          .addTo(map);
      });

      mapInstanceRef.current = map;
      return () => {
        map.remove();
        mapInstanceRef.current = null;
      };
    } catch {
      setMapLibreFailed(true);
    }
  }, [hasStyleUrl, selectedTrain.trainNumber]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.easeTo({
      pitch: cameraMode === 'isometric' ? 50 : 0,
      bearing: cameraMode === 'isometric' ? -15 : 0,
      duration: 600,
    });
  }, [cameraMode]);

  const indiaPath = useMemo(() => {
    return (
      INDIA_OUTLINE_COORDS.map(([lng, lat], i) => {
        const p = projectToSvg({ lng, lat }, SVG_W, SVG_H, 22);
        return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ') + ' Z'
    );
  }, []);

  const routePath = useMemo(() => {
    return selectedTrain.route
      .map((s, i) => {
        const p = projectToSvg(s.coordinates, SVG_W, SVG_H, 22);
        return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');
  }, [selectedTrain.route]);

  const selectedSvgPos = useMemo(
    () => projectToSvg(livePos.coordinates, SVG_W, SVG_H, 22),
    [livePos.coordinates]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (compact) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.px + dx, y: dragStartRef.current.py + dy });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const showFallback = !hasStyleUrl || mapLibreFailed;

  if (!showFallback) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-[#EAEAEA] dark:border-[#2E2E2E] ${
          compact ? 'h-[320px]' : 'h-[430px] sm:h-[500px]'
        }`}
      >
        <div ref={mapContainerRef} className="h-full w-full" />
        {onCameraModeChange && (
          <div className="absolute bottom-3 left-3 flex gap-1 rounded-lg border border-[#EAEAEA] bg-white p-1 shadow-sm dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
            <button
              type="button"
              onClick={() => onCameraModeChange('isometric')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                cameraMode === 'isometric'
                  ? 'bg-[#F07818] text-white'
                  : 'text-[#292929] dark:text-[#F2F2F2]'
              }`}
            >
              {t.actions.isometricView}
            </button>
            <button
              type="button"
              onClick={() => onCameraModeChange('top')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                cameraMode === 'top'
                  ? 'bg-[#F07818] text-white'
                  : 'text-[#292929] dark:text-[#F2F2F2]'
              }`}
            >
              {t.actions.topView}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] dark:border-[#2E2E2E] dark:bg-[#181B20] ${
        compact ? 'h-[320px]' : 'h-[430px] sm:h-[500px]'
      }`}
    >
      {/* Interactive SVG schematic India map with subtle isometric perspective toggle */}
      <div
        className={`flex h-full w-full items-center justify-center overflow-hidden ${
          preferences.animationsEnabled ? 'transition-transform duration-500 ease-out' : ''
        }`}
        style={{
          transform:
            cameraMode === 'isometric' && !compact
              ? 'perspective(1100px) rotateX(28deg) scale(0.98)'
              : 'perspective(1100px) rotateX(0deg) scale(1)',
        }}
      >
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className={`h-full w-full select-none ${compact ? '' : 'cursor-grab active:cursor-grabbing'}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          role="img"
          aria-label={t.tracking.mapFallbackTitle}
        >
          <g transform={`translate(${pan.x}, ${pan.y}) translate(${SVG_W / 2}, ${SVG_H / 2}) scale(${zoom}) translate(${-SVG_W / 2}, ${-SVG_H / 2})`}>
            {/* Subtle coordinate graticule */}
            {[1, 2, 3, 4].map((idx) => (
              <line
                key={`h-${idx}`}
                x1={0}
                x2={SVG_W}
                y1={(SVG_H / 5) * idx}
                y2={(SVG_H / 5) * idx}
                stroke={preferences.theme === 'dark' ? '#252930' : '#E7E7E7'}
                strokeDasharray="4 6"
              />
            ))}
            {[1, 2, 3, 4].map((idx) => (
              <line
                key={`v-${idx}`}
                y1={0}
                y2={SVG_H}
                x1={(SVG_W / 5) * idx}
                x2={(SVG_W / 5) * idx}
                stroke={preferences.theme === 'dark' ? '#252930' : '#E7E7E7'}
                strokeDasharray="4 6"
              />
            ))}

            {/* India silhouette */}
            <path
              d={indiaPath}
              fill={preferences.theme === 'dark' ? '#22262D' : '#FFFFFF'}
              stroke={preferences.theme === 'dark' ? '#3B414D' : '#D5D5D5'}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />

            {/* Secondary faint demo corridors */}
            {allTrains
              .filter((tr) => tr.trainNumber !== selectedTrain.trainNumber)
              .map((tr) => {
                const d = tr.route
                  .map((s, idx) => {
                    const p = projectToSvg(s.coordinates, SVG_W, SVG_H, 22);
                    return `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(' ');
                return (
                  <path
                    key={`corridor-${tr.trainNumber}`}
                    d={d}
                    fill="none"
                    stroke={preferences.theme === 'dark' ? '#393E48' : '#E2E2E2'}
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                    className={onSelectTrain ? 'cursor-pointer hover:stroke-[#FF9A3D]' : ''}
                    onClick={() => onSelectTrain?.(tr.trainNumber)}
                  />
                );
              })}

            {/* Active selected railway corridor */}
            <path
              d={routePath}
              fill="none"
              stroke="#FFF0E3"
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={preferences.theme === 'dark' ? 0.25 : 0.9}
            />
            <path
              d={routePath}
              fill="none"
              stroke="#F07818"
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Station markers along selected route */}
            {selectedTrain.route.map((stop, idx) => {
              const p = projectToSvg(stop.coordinates, SVG_W, SVG_H, 22);
              const isEndpoint = idx === 0 || idx === selectedTrain.route.length - 1;
              return (
                <g key={stop.stationCode}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isEndpoint ? 5.5 : 4}
                    fill={isEndpoint ? '#F07818' : preferences.theme === 'dark' ? '#1D1D1D' : '#FFFFFF'}
                    stroke="#F07818"
                    strokeWidth={2}
                  />
                  <text
                    x={p.x + 8}
                    y={p.y + 4}
                    fontSize={compact ? 10 : 11}
                    fontWeight={isEndpoint ? 700 : 500}
                    fill={preferences.theme === 'dark' ? '#E8E8E8' : '#292929'}
                    className="font-mono"
                  >
                    {stop.stationCode}
                  </text>
                </g>
              );
            })}

            {/* Other demo train markers */}
            {allTrains
              .filter((tr) => tr.trainNumber !== selectedTrain.trainNumber)
              .slice(0, 6)
              .map((tr) => {
                const p = projectToSvg(tr.currentCoordinates, SVG_W, SVG_H, 22);
                return (
                  <g
                    key={`marker-${tr.trainNumber}`}
                    className={onSelectTrain ? 'cursor-pointer' : ''}
                    onClick={() => onSelectTrain?.(tr.trainNumber)}
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={4}
                      fill={preferences.theme === 'dark' ? '#9CA3AF' : '#777777'}
                      stroke="#FFFFFF"
                      strokeWidth={1.2}
                    />
                  </g>
                );
              })}

            {/* Active simulated train marker */}
            <g
              transform={`translate(${selectedSvgPos.x}, ${selectedSvgPos.y})`}
              aria-label={`${selectedTrain.trainNumber} simulated position`}
            >
              <circle r={13} fill="#F07818" opacity={0.18} />
              <circle r={8} fill="#F07818" stroke="#FFFFFF" strokeWidth={2.2} />
            </g>
          </g>
        </svg>
      </div>

      {/* Top overlay: MapLibre config notice & title */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2">
        <div className="max-w-sm rounded-lg border border-[#EAEAEA] bg-white/95 px-3 py-2 text-xs shadow-sm dark:border-[#2E2E2E] dark:bg-[#1D1D1D]/95">
          <div className="flex items-center gap-1.5 font-semibold text-[#292929] dark:text-[#F2F2F2]">
            <Layers className="h-3.5 w-3.5 text-[#F07818]" />
            <span>{t.tracking.mapFallbackTitle}</span>
          </div>
          {!compact && (
            <p className="mt-0.5 text-[11px] leading-snug text-[#777777] dark:text-[#A3A3A3]">
              {t.tracking.mapFallbackBody}
            </p>
          )}
        </div>

        {/* Zoom Controls */}
        {!compact && (
          <div className="pointer-events-auto flex flex-col gap-1 rounded-lg border border-[#EAEAEA] bg-white/95 p-1 shadow-sm dark:border-[#2E2E2E] dark:bg-[#1D1D1D]/95">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.25).toFixed(2))))}
              className="btn-press flex h-9 w-9 items-center justify-center rounded-lg text-[#292929] hover:bg-[#FFF0E3] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:text-[#F2F2F2] dark:hover:bg-[#2B1D12]"
              aria-label={t.actions.zoomIn}
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.25).toFixed(2))))}
              className="btn-press flex h-9 w-9 items-center justify-center rounded-lg text-[#292929] hover:bg-[#FFF0E3] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:text-[#F2F2F2] dark:hover:bg-[#2B1D12]"
              aria-label={t.actions.zoomOut}
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetView}
              className="btn-press flex h-9 w-9 items-center justify-center rounded-lg text-[#292929] hover:bg-[#FFF0E3] hover:text-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:text-[#F2F2F2] dark:hover:bg-[#2B1D12]"
              aria-label={t.actions.resetMap}
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Legend + Camera Mode Toggle */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#EAEAEA] bg-white/95 px-3 py-1.5 text-[11px] text-[#777777] shadow-sm dark:border-[#2E2E2E] dark:bg-[#1D1D1D]/95 dark:text-[#A3A3A3]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F07818]" />
            {t.tracking.trainMarker}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[#F07818]" />
            {t.tracking.routeLine}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-[#F07818] bg-white dark:bg-[#1D1D1D]" />
            {t.tracking.stationMarker}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-[#292929] dark:text-[#F2F2F2]">
            <Train className="h-3 w-3 text-[#F07818]" />
            <span className="tabular-nums font-mono">{selectedTrain.trainNumber}</span>
          </span>
        </div>

        {onCameraModeChange && !compact && (
          <div className="flex items-center gap-1 rounded-xl border border-[#EAEAEA] bg-white/95 p-1 shadow-sm dark:border-[#2E2E2E] dark:bg-[#1D1D1D]/95">
            <button
              type="button"
              onClick={() => onCameraModeChange('isometric')}
              className={`btn-press whitespace-nowrap rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
                cameraMode === 'isometric'
                  ? 'bg-[#F07818] text-white'
                  : 'text-[#292929] hover:text-[#F07818] dark:text-[#E5E5E5]'
              }`}
            >
              {t.actions.isometricView}
            </button>
            <button
              type="button"
              onClick={() => onCameraModeChange('top')}
              className={`btn-press whitespace-nowrap rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
                cameraMode === 'top'
                  ? 'bg-[#F07818] text-white'
                  : 'text-[#292929] hover:text-[#F07818] dark:text-[#E5E5E5]'
              }`}
            >
              {t.actions.topView}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
