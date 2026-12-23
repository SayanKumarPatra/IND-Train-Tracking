import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, TrainFront } from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { stationService } from '@/src/services/railway/station.service';
import type { Station, StationBoardResponse } from '@/src/types/railway';
import { LiquidTabs } from '@/src/components/common/LiquidTabs';
import { PullToRefresh, RefreshButton } from '@/src/components/common/PullToRefresh';
import { StationBoardSkeleton } from '@/src/components/common/Skeletons';

interface StationBoardPageProps {
  initialCode?: string | null;
  navigate: (to: string) => void;
}

type BoardFilter = 'ALL' | 'ARRIVING' | 'DEPARTING' | 'THROUGH';

export const StationBoardPage: React.FC<StationBoardPageProps> = ({
  initialCode,
  navigate,
}) => {
  const { t } = useApp();
  const [stations, setStations] = useState<Station[]>([]);
  const [stationSearch, setStationSearch] = useState('');
  const [selectedCode, setSelectedCode] = useState(initialCode || 'NDLS');
  const [board, setBoard] = useState<StationBoardResponse | null>(null);
  const [filter, setFilter] = useState<BoardFilter>('ALL');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadBoard = useCallback(async (code: string, showSpin = false) => {
    if (showSpin) setRefreshing(true);
    const res = await stationService.getBoard(code);
    if (showSpin) await new Promise((r) => setTimeout(r, 260));
    setBoard(res);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    let active = true;
    stationService.search('').then((list) => {
      if (!active) return;
      setStations(list);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void loadBoard(selectedCode, false);
  }, [selectedCode, loadBoard]);

  const filteredStations = useMemo(() => {
    const q = stationSearch.trim().toLowerCase();
    if (!q) return stations.slice(0, 12);
    return stations
      .filter(
        (s) =>
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [stations, stationSearch]);

  const visibleEntries = useMemo(() => {
    if (!board) return [];
    if (filter === 'ALL') return board.entries;
    return board.entries.filter((entry) => entry.direction === filter);
  }, [board, filter]);

  return (
    <PullToRefresh
      onRefresh={() => loadBoard(selectedCode, true)}
      pullLabel={t.actions.pullToRefresh}
      releaseLabel={t.actions.releaseToRefresh}
      refreshingLabel={t.actions.refreshing}
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold text-[#F07818]">{t.demoBadge}</div>
            <h1 className="mt-1 text-2xl font-bold text-[#292929] sm:text-3xl dark:text-[#F2F2F2]">
              {t.station.title}
            </h1>
            <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
              {t.station.subtitle}
            </p>
          </div>
          <div className="hidden lg:block">
            <RefreshButton
              onClick={() => void loadBoard(selectedCode, true)}
              refreshing={refreshing}
              label={t.actions.refresh}
            />
          </div>
        </div>

        {/* Station Search & Quick Picker */}
        <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#777777]" />
            <input
              type="text"
              value={stationSearch}
              onChange={(e) => setStationSearch(e.target.value)}
              placeholder={t.station.searchPlaceholder}
              className="min-h-[48px] w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] py-2.5 pr-4 pl-10 text-sm text-[#292929] placeholder:text-[#777777] focus:border-[#F07818] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F07818]/20 dark:border-[#3A3A3A] dark:bg-[#141414] dark:text-[#F2F2F2]"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {filteredStations.map((st) => (
              <button
                key={st.code}
                type="button"
                onClick={() => setSelectedCode(st.code)}
                className={`btn-press min-h-[40px] whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold ${
                  selectedCode === st.code
                    ? 'bg-[#F07818] text-white'
                    : 'bg-[#F7F7F7] text-[#292929] hover:bg-[#FFF0E3] hover:text-[#F07818] dark:bg-[#242424] dark:text-[#F2F2F2]'
                }`}
              >
                <span className="font-mono">{st.code}</span> · {st.city}
              </button>
            ))}
          </div>
        </section>

        {/* Station Live Board Panel */}
        <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
          {loading || refreshing ? (
            <StationBoardSkeleton />
          ) : !board ? (
            <div className="py-12 text-center">
              <TrainFront className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
              <div className="text-xs font-semibold text-[#F07818]">{t.unavailableBadge}</div>
              <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
                {t.station.noTrains}
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col justify-between gap-4 border-b border-[#EAEAEA] pb-4 md:flex-row md:items-end dark:border-[#2E2E2E]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#777777] dark:text-[#A3A3A3]">
                    <span className="font-mono font-semibold text-[#F07818]">
                      {board.station.code}
                    </span>
                    <span>·</span>
                    <span>
                      {t.station.zone}: {board.station.zone}
                    </span>
                    <span>·</span>
                    <span>
                      {board.station.platformsCount} {t.station.platforms}
                    </span>
                    <span>·</span>
                    <span>{t.demoBadge}</span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-[#292929] dark:text-[#F2F2F2]">
                    {board.station.name}
                  </h2>
                </div>

                <LiquidTabs<BoardFilter>
                  id="station-board-filters"
                  size="sm"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: 'ALL', label: t.actions.all },
                    { value: 'ARRIVING', label: t.station.arriving },
                    { value: 'DEPARTING', label: t.station.departing },
                    { value: 'THROUGH', label: t.station.through },
                  ]}
                />
              </div>

              {refreshing ? (
                <div className="mt-4">
                  <StationBoardSkeleton />
                </div>
              ) : visibleEntries.length === 0 ? (
                <div className="py-12 text-center">
                  <TrainFront className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
                  <p className="text-sm text-[#777777] dark:text-[#A3A3A3]">
                    {t.station.noTrains}
                  </p>
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[660px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#EAEAEA] font-medium text-[#777777] dark:border-[#2E2E2E] dark:text-[#A3A3A3]">
                        <th className="py-2.5 pr-4">{t.details.trainNumber}</th>
                        <th className="py-2.5 pr-4">
                          {t.station.arriving} / {t.station.departing}
                        </th>
                        <th className="py-2.5 pr-4">{t.station.scheduled}</th>
                        <th className="py-2.5 pr-4">{t.station.expected}</th>
                        <th className="py-2.5 pr-4">{t.tracking.delay}</th>
                        <th className="py-2.5">{t.details.platform}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2E2E2E]">
                      {visibleEntries.map((entry) => (
                        <tr
                          key={`${entry.trainNumber}-${entry.direction}`}
                          className="hover:bg-[#F7F7F7]/70 dark:hover:bg-[#242424]/60"
                        >
                          <td className="py-3.5 pr-4">
                            <button
                              type="button"
                              onClick={() => navigate(`/train/${entry.trainNumber}`)}
                              className="text-left hover:text-[#F07818]"
                            >
                              <div className="font-mono font-semibold tabular-nums text-[#F07818]">
                                {entry.trainNumber}
                              </div>
                              <div className="font-medium text-[#292929] dark:text-[#F2F2F2]">
                                {entry.trainName}
                              </div>
                            </button>
                          </td>
                          <td className="py-3.5 pr-4 text-[#555555] dark:text-[#B5B5B5]">
                            <div>
                              {entry.originCode} → {entry.destinationCode}
                            </div>
                            <div className="text-[11px] text-[#777777]">
                              {entry.direction === 'ARRIVING'
                                ? t.station.arriving
                                : entry.direction === 'DEPARTING'
                                ? t.station.departing
                                : t.station.through}
                            </div>
                          </td>
                          <td className="py-3.5 pr-4 font-mono tabular-nums text-[#292929] dark:text-[#F2F2F2]">
                            <div>{entry.scheduledArrival}</div>
                            <div className="text-[#777777]">{entry.scheduledDeparture}</div>
                          </td>
                          <td className="py-3.5 pr-4 font-mono font-semibold tabular-nums text-[#F07818]">
                            <div>{entry.expectedArrival}</div>
                            <div>{entry.expectedDeparture}</div>
                          </td>
                          <td
                            className={`py-3.5 pr-4 font-semibold tabular-nums ${
                              entry.delayMinutes > 10
                                ? 'text-[#DC2626]'
                                : 'text-[#292929] dark:text-[#F2F2F2]'
                            }`}
                          >
                            {entry.delayMinutes === 0
                              ? t.tracking.onTime
                              : `${entry.delayMinutes}m`}
                          </td>
                          <td className="py-3.5 text-[#777777] dark:text-[#A3A3A3]">
                            {entry.platformPlaceholder}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </PullToRefresh>
  );
};
