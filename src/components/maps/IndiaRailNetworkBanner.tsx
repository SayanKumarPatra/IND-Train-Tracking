import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { INDIA_OUTLINE_COORDS, projectToSvg } from '@/src/utils/indiaGeo';
import { useApp } from '@/src/contexts/AppContext';

interface IndiaRailNetworkBannerProps {
  onOpenMap: () => void;
}

const MAP_W = 240;
const MAP_H = 220;

const MAJOR_NODES: { code: string; lng: number; lat: number }[] = [
  { code: 'NDLS', lng: 77.2197, lat: 28.6429 },
  { code: 'MMCT', lng: 72.8194, lat: 18.9696 },
  { code: 'HWH', lng: 88.3426, lat: 22.5839 },
  { code: 'MAS', lng: 80.275, lat: 13.0827 },
  { code: 'SBC', lng: 77.5712, lat: 12.9781 },
  { code: 'NGP', lng: 79.0882, lat: 21.152 },
  { code: 'ADI', lng: 72.6002, lat: 23.0266 },
];

const CORRIDORS: [string, string][] = [
  ['NDLS', 'ADI'],
  ['NDLS', 'NGP'],
  ['NDLS', 'HWH'],
  ['ADI', 'MMCT'],
  ['MMCT', 'NGP'],
  ['NGP', 'HWH'],
  ['NGP', 'MAS'],
  ['MMCT', 'SBC'],
  ['SBC', 'MAS'],
];

/**
 * Reusable promotional banner matching the reference "Explore India's Rail Network" card.
 * Uses the real INDIA_OUTLINE_COORDS silhouette with orange railway corridors and station markers.
 */
export const IndiaRailNetworkBanner: React.FC<IndiaRailNetworkBannerProps> = ({ onOpenMap }) => {
  const { t } = useApp();

  const indiaPath = useMemo(
    () =>
      INDIA_OUTLINE_COORDS.map(([lng, lat], i) => {
        const p = projectToSvg({ lng, lat }, MAP_W, MAP_H, 10);
        return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ') + ' Z',
    []
  );

  const nodeMap = useMemo(() => {
    const map: Record<string, { x: number; y: number }> = {};
    for (const n of MAJOR_NODES) {
      map[n.code] = projectToSvg({ lng: n.lng, lat: n.lat }, MAP_W, MAP_H, 10);
    }
    return map;
  }, []);

  const hubPos = nodeMap.NGP;

  return (
    <section className="app-card relative overflow-hidden rounded-[18px] border border-[#EAEAEA] bg-[#FFF8F2] dark:border-[#2E2E2E] dark:bg-[#1E1915]">
      {/* Subtle architectural orange edge accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-[#F07818]/18"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-10 h-24 w-24 rounded-full bg-[#F07818]/14"
      />

      <div className="relative grid grid-cols-12 items-center gap-2 p-4 sm:p-6">
        {/* Left Copy + CTA */}
        <div className="col-span-7 flex flex-col items-start sm:col-span-7">
          <h2 className="font-display text-[18px] font-extrabold leading-[1.18] tracking-tight text-[#292929] sm:text-[22px] dark:text-[#F5F5F5]">
            <span className="block">{t.home.networkTitleTop}</span>
            <span className="block text-[#F07818]">{t.home.networkTitleAccent}</span>
          </h2>
          <p className="mt-2 max-w-[260px] text-[12px] leading-snug text-[#555555] sm:text-[13.5px] dark:text-[#B5B5B5]">
            {t.home.networkDesc}
          </p>
          <button
            type="button"
            onClick={onOpenMap}
            className="btn-press mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#F07818] px-4 text-[12.5px] font-semibold text-white shadow-[0_4px_12px_rgba(240,120,24,0.26)] hover:bg-[#D9680E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2 sm:min-h-[46px] sm:px-5 sm:text-sm"
          >
            <span>{t.home.openLiveMap}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        {/* Right Accurate India Map Illustration */}
        <div className="col-span-5 flex items-center justify-end">
          <svg
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            className="h-[138px] w-full max-w-[190px] sm:h-[172px] sm:max-w-[220px]"
            role="img"
            aria-label={t.home.indiaMapPreview}
          >
            {/* Subtle track lines bottom-right */}
            <path d="M162 214L238 172" stroke="#F07818" strokeOpacity="0.14" strokeWidth="2" />
            <path d="M174 218L240 184" stroke="#F07818" strokeOpacity="0.12" strokeWidth="2" />

            {/* India silhouette */}
            <path
              d={indiaPath}
              className="fill-white stroke-[#E4D3C3] dark:fill-[#262320] dark:stroke-[#463B32]"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Orange railway corridors */}
            {CORRIDORS.map(([from, to]) => {
              const a = nodeMap[from];
              const b = nodeMap[to];
              if (!a || !b) return null;
              return (
                <line
                  key={`${from}-${to}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#F07818"
                  strokeWidth="2.4"
                  strokeDasharray="4 3"
                  strokeLinecap="round"
                />
              );
            })}

            {/* Station dots */}
            {MAJOR_NODES.map((n) => {
              const p = nodeMap[n.code];
              if (!p || n.code === 'NGP') return null;
              return (
                <g key={n.code}>
                  <circle cx={p.x} cy={p.y} r="5.5" fill="#FFF0E3" />
                  <circle cx={p.x} cy={p.y} r="3.4" fill="#FFFFFF" stroke="#F07818" strokeWidth="2" />
                </g>
              );
            })}

            {/* Focal train location pin marker */}
            {hubPos && (
              <g transform={`translate(${hubPos.x}, ${hubPos.y - 10})`}>
                <path
                  d="M0 -18C-8.8 -18 -16 -10.8 -16 -2C-16 8.5 0 22 0 22C0 22 16 8.5 16 -2C16 -10.8 8.8 -18 0 -18Z"
                  fill="#F07818"
                />
                <circle cx="0" cy="-2" r="9.5" fill="#FFFFFF" />
                {/* Crisp mini train outline */}
                <rect x="-4.5" y="-7.5" width="9" height="8.5" rx="2" fill="none" stroke="#F07818" strokeWidth="1.5" />
                <line x1="-4.5" y1="-3" x2="4.5" y2="-3" stroke="#F07818" strokeWidth="1.3" />
                <circle cx="-2" cy="-0.8" r="0.9" fill="#F07818" />
                <circle cx="2" cy="-0.8" r="0.9" fill="#F07818" />
                <line x1="-2.5" y1="1.2" x2="-4" y2="3" stroke="#F07818" strokeWidth="1.3" strokeLinecap="round" />
                <line x1="2.5" y1="1.2" x2="4" y2="3" stroke="#F07818" strokeWidth="1.3" strokeLinecap="round" />
              </g>
            )}
          </svg>
        </div>
      </div>
    </section>
  );
};
