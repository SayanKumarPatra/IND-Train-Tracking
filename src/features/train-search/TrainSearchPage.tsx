import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, Search, Shuffle, SlidersHorizontal } from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { trainService } from '@/src/services/railway/train.service';
import { stationService } from '@/src/services/railway/station.service';
import type {
  BetweenStationsResult,
  Station,
  TrainCategory,
  TrainSummary,
} from '@/src/types/railway';
import { TrainCard } from '@/src/components/trains/TrainCard';
import { LiquidTabs } from '@/src/components/common/LiquidTabs';
import { BottomSheet } from '@/src/components/common/BottomSheet';
import { TrainCardSkeleton } from '@/src/components/common/Skeletons';

interface TrainSearchPageProps {
  initialQuery?: string | null;
  initialCategory?: string | null;
  initialTab?: string | null;
  navigate: (to: string) => void;
}

const CATEGORIES: (TrainCategory | 'All')[] = [
  'All',
  'Vande Bharat',
  'Rajdhani',
  'Superfast',
  'Express',
  'Shatabdi',
  'Duronto',
  'Passenger',
];

export const TrainSearchPage: React.FC<TrainSearchPageProps> = ({
  initialQuery,
  initialCategory,
  initialTab,
  navigate,
}) => {
  const { t, addRecentSearch, addRecentTrain } = useApp();

  const [tab, setTab] = useState<'train' | 'between'>(
    initialTab === 'between' ? 'between' : 'train'
  );
  const [query, setQuery] = useState(initialQuery ?? '');
  const [category, setCategory] = useState<TrainCategory | 'All'>(
    CATEGORIES.includes((initialCategory as TrainCategory) || 'All')
      ? (initialCategory as TrainCategory | 'All')
      : 'All'
  );
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [results, setResults] = useState<TrainSummary[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [fromCode, setFromCode] = useState('HWH');
  const [toCode, setToCode] = useState('NDLS');
  const [journeyDate, setJourneyDate] = useState('2026-12-28');
  const [betweenResults, setBetweenResults] = useState<BetweenStationsResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchingBetween, setSearchingBetween] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      trainService.search(query, category),
      stationService.search(''),
      trainService.getBetweenStations('HWH', 'NDLS'),
    ]).then(([tr, st, bt]) => {
      if (!active) return;
      setResults(tr);
      setStations(st);
      setBetweenResults(bt);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    trainService.search(query, category).then((tr) => {
      if (active) setResults(tr);
    });
    return () => {
      active = false;
    };
  }, [query, category]);

  const handleBetweenSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromCode || !toCode || fromCode === toCode) return;
    setSearchingBetween(true);
    const list = await trainService.getBetweenStations(fromCode, toCode, journeyDate);
    setBetweenResults(list);
    setSearchingBetween(false);
  };

  const swapStations = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const stationOptions = useMemo(
    () =>
      stations.map((s) => (
        <option key={s.code} value={s.code}>
          {s.name} ({s.code})
        </option>
      )),
    [stations]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs font-semibold text-[#F07818]">{t.demoBadge}</div>
          <h1 className="mt-1 text-2xl font-bold text-[#292929] sm:text-3xl dark:text-[#F2F2F2]">
            {t.search.title}
          </h1>
        </div>

        <LiquidTabs<'train' | 'between'>
          id="search-page-tabs"
          value={tab}
          onChange={setTab}
          size="sm"
          options={[
            { value: 'train', label: t.search.tabByTrain },
            { value: 'between', label: t.search.tabBetween },
          ]}
        />
      </div>

      {tab === 'train' ? (
        <div className="space-y-5">
          {/* Search input & category filters */}
          <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-4 sm:p-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) addRecentSearch(query.trim());
              }}
              className="flex flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.search.placeholderTrain}
                  className="min-h-[48px] w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] py-2.5 pr-4 pl-10 text-sm text-[#292929] placeholder:text-[#777777] focus:border-[#F07818] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F07818]/20 dark:border-[#3A3A3A] dark:bg-[#141414] dark:text-[#F2F2F2]"
                />
              </div>

              <div className="flex gap-2">
                {/* Mobile Filter Bottom Sheet trigger */}
                <button
                  type="button"
                  onClick={() => setFilterSheetOpen(true)}
                  className="btn-press inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#F07818] bg-white px-4 text-sm font-semibold text-[#F07818] lg:hidden dark:bg-[#1D1D1D]"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>
                    {t.actions.filters}
                    {category !== 'All' ? ` (${category})` : ''}
                  </span>
                </button>

                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="btn-press min-h-[48px] rounded-xl border border-[#EAEAEA] px-4 text-sm font-semibold text-[#777777] hover:border-[#F07818] hover:text-[#F07818] dark:border-[#3A3A3A]"
                  >
                    {t.actions.clearAll}
                  </button>
                )}
              </div>
            </form>

            {/* Desktop Liquid Category Filter Tabs */}
            <div className="mt-4 hidden lg:block">
              <LiquidTabs<TrainCategory | 'All'>
                id="search-category-liquid"
                size="sm"
                value={category}
                onChange={setCategory}
                options={CATEGORIES.map((cat) => ({
                  value: cat,
                  label: cat === 'All' ? t.search.allCategories : cat,
                }))}
              />
            </div>
          </div>

          <div className="text-xs font-medium text-[#777777] dark:text-[#A3A3A3]">
            <span className="font-mono font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
              {results.length}
            </span>{' '}
            {t.search.resultsCount}
            {category !== 'All' && (
              <>
                {' · '}
                <span className="font-semibold text-[#F07818]">{category}</span>
              </>
            )}
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <TrainCardSkeleton />
              <TrainCardSkeleton />
              <TrainCardSkeleton />
            </div>
          ) : results.length === 0 ? (
            <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-10 text-center dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
              <h2 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
                {t.search.noResults}
              </h2>
              <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
                {t.search.noResultsHint}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {results.map((train) => (
                <TrainCard
                  key={train.number}
                  train={train}
                  onOpenDetails={(num) => {
                    addRecentTrain(num);
                    navigate(`/train/${num}`);
                  }}
                  onOpenTracking={(num) => {
                    addRecentTrain(num);
                    navigate(`/live-tracking?train=${num}`);
                  }}
                />
              ))}
            </div>
          )}

          {/* Mobile Draggable Filter Bottom Sheet */}
          <BottomSheet
            open={filterSheetOpen}
            onClose={() => setFilterSheetOpen(false)}
            initialSnap="half"
            title={t.actions.filters}
            bottomOffset={64}
          >
            <div className="grid grid-cols-2 gap-2.5">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setFilterSheetOpen(false);
                    }}
                    className={`btn-press min-h-[48px] rounded-xl border px-3 text-sm font-semibold ${
                      active
                        ? 'border-[#F07818] bg-[#F07818] text-white'
                        : 'border-[#EAEAEA] bg-[#F7F7F7] text-[#292929] dark:border-[#3A3A3A] dark:bg-[#242424] dark:text-[#F2F2F2]'
                    }`}
                  >
                    {cat === 'All' ? t.search.allCategories : cat}
                  </button>
                );
              })}
            </div>
          </BottomSheet>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Trains Between Stations Form */}
          <form
            onSubmit={handleBetweenSearch}
            className="app-card grid gap-4 rounded-xl border border-[#EAEAEA] bg-white p-5 md:grid-cols-12 md:items-end dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
          >
            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-medium text-[#777777] dark:text-[#A3A3A3]">
                {t.search.fromStation}
              </label>
              <select
                value={fromCode}
                onChange={(e) => setFromCode(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] px-3 text-sm text-[#292929] focus:border-[#F07818] focus:bg-white focus:outline-none dark:border-[#3A3A3A] dark:bg-[#141414] dark:text-[#F2F2F2]"
              >
                {stationOptions}
              </select>
            </div>

            <div className="flex justify-center md:col-span-1">
              <button
                type="button"
                onClick={swapStations}
                aria-label={t.actions.swapStations}
                className="btn-press inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#F07818]/50 bg-[#FFF0E3] text-[#F07818] hover:bg-[#F07818] hover:text-white dark:bg-[#2B1D12]"
              >
                <Shuffle className="h-4 w-4" />
              </button>
            </div>

            <div className="md:col-span-3">
              <label className="mb-1.5 block text-xs font-medium text-[#777777] dark:text-[#A3A3A3]">
                {t.search.toStation}
              </label>
              <select
                value={toCode}
                onChange={(e) => setToCode(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] px-3 text-sm text-[#292929] focus:border-[#F07818] focus:bg-white focus:outline-none dark:border-[#3A3A3A] dark:bg-[#141414] dark:text-[#F2F2F2]"
              >
                {stationOptions}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#777777] dark:text-[#A3A3A3]">
                {t.search.journeyDate}
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#777777]" />
                <input
                  type="date"
                  value={journeyDate}
                  onChange={(e) => setJourneyDate(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] py-2 pr-2 pl-8 text-xs text-[#292929] focus:border-[#F07818] focus:outline-none dark:border-[#3A3A3A] dark:bg-[#141414] dark:text-[#F2F2F2]"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="btn-press min-h-[48px] w-full rounded-xl bg-[#F07818] px-4 text-sm font-semibold text-white hover:bg-[#D4650F]"
              >
                {t.actions.search}
              </button>
            </div>
          </form>

          {fromCode === toCode && (
            <p className="text-xs font-medium text-[#DC2626]">
              {t.search.selectDifferentStations}
            </p>
          )}

          {searchingBetween ? (
            <div className="space-y-3">
              <TrainCardSkeleton />
              <TrainCardSkeleton />
            </div>
          ) : betweenResults.length === 0 ? (
            <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-10 text-center dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
              <h2 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
                {t.search.noResults}
              </h2>
              <p className="mt-1 text-xs text-[#777777] dark:text-[#A3A3A3]">
                HWH → NDLS, NDLS → BSB, MMCT → ADI, HWH → MAS
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {betweenResults.map((res) => (
                <div
                  key={res.train.number}
                  className="app-card flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-5 sm:flex-row sm:items-center dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#777777] dark:text-[#A3A3A3]">
                      <span className="font-mono font-semibold tabular-nums text-[#F07818]">
                        {res.train.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{res.train.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.demoBadge}</span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
                      {res.train.name}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-[#555555] dark:text-[#B5B5B5]">
                      <span className="font-mono font-semibold tabular-nums">
                        {res.fromStop.scheduledDeparture} ({res.fromStop.stationCode})
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#F07818]" />
                      <span className="font-mono font-semibold tabular-nums">
                        {res.toStop.scheduledArrival} ({res.toStop.stationCode})
                      </span>
                      <span className="text-[#777777]">·</span>
                      <span className="tabular-nums">{res.segmentDuration}</span>
                      <span className="text-[#777777]">·</span>
                      <span className="tabular-nums">{res.segmentDistanceKm} km</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/train/${res.train.number}`)}
                      className="btn-press min-h-[48px] flex-1 whitespace-nowrap rounded-xl border border-[#F07818] px-4 text-sm font-semibold text-[#F07818] hover:bg-[#FFF0E3] sm:flex-none"
                    >
                      {t.actions.viewDetails}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/live-tracking?train=${res.train.number}`)}
                      className="btn-press min-h-[48px] flex-1 whitespace-nowrap rounded-xl bg-[#F07818] px-4 text-sm font-semibold text-white hover:bg-[#D4650F] sm:flex-none"
                    >
                      {t.actions.liveTrack}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
