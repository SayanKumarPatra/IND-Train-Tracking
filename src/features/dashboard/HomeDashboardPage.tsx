import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Compass,
  MapPin,
  Search,
  Shuffle,
  Ticket,
  TrainFront,
} from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { trainService } from '@/src/services/railway/train.service';
import type { LiveTrainStatus, TrainSummary } from '@/src/types/railway';
import { TrainCard } from '@/src/components/trains/TrainCard';
import { IndiaRailwayMap } from '@/src/components/maps/IndiaRailwayMap';
import { DashboardSkeleton } from '@/src/components/common/Skeletons';
import { PWAInstallButton } from '@/src/components/common/PWAControls';

interface HomeDashboardPageProps {
  navigate: (to: string) => void;
}

export const HomeDashboardPage: React.FC<HomeDashboardPageProps> = ({ navigate }) => {
  const { t, favourites, recentSearches, recentTrains, addRecentSearch, addRecentTrain } =
    useApp();

  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [allTrains, setAllTrains] = useState<TrainSummary[]>([]);
  const [liveStatuses, setLiveStatuses] = useState<LiveTrainStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([trainService.search('', 'All'), trainService.getAllLiveStatuses()]).then(
      ([trains, statuses]) => {
        if (!active) return;
        setAllTrains(trains);
        setLiveStatuses(statuses);
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allTrains.slice(0, 5);
    return allTrains
      .filter(
        (tr) =>
          tr.number.toLowerCase().includes(q) ||
          tr.name.toLowerCase().includes(q) ||
          tr.sourceCode.toLowerCase().includes(q) ||
          tr.destinationCode.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [allTrains, query]);

  const vandeBharatTrains = useMemo(
    () => allTrains.filter((tr) => tr.category === 'Vande Bharat').slice(0, 3),
    [allTrains]
  );

  const expressTrains = useMemo(
    () =>
      allTrains
        .filter((tr) => tr.category === 'Rajdhani' || tr.category === 'Superfast' || tr.category === 'Express')
        .slice(0, 3),
    [allTrains]
  );

  const recentTrainObjects = useMemo(
    () =>
      recentTrains
        .map((num) => allTrains.find((tr) => tr.number === num))
        .filter((tr): tr is TrainSummary => Boolean(tr))
        .slice(0, 3),
    [allTrains, recentTrains]
  );

  const favouriteTrainObjects = useMemo(
    () =>
      favourites
        .map((num) => allTrains.find((tr) => tr.number === num))
        .filter((tr): tr is TrainSummary => Boolean(tr))
        .slice(0, 3),
    [allTrains, favourites]
  );

  const primaryLiveStatus = useMemo(
    () => liveStatuses.find((s) => s.trainNumber === '22436') ?? liveStatuses[0] ?? null,
    [liveStatuses]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      addRecentSearch(trimmed);
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/search');
    }
    setShowSuggestions(false);
  };

  const openDetails = (num: string) => {
    addRecentTrain(num);
    navigate(`/train/${num}`);
  };

  const openTracking = (num: string) => {
    addRecentTrain(num);
    navigate(`/live-tracking?train=${num}`);
  };

  if (loading) return <DashboardSkeleton />;

  const quickActions = [
    { label: t.home.quickLiveStatus, icon: Compass, path: '/live-tracking' },
    { label: t.home.quick3DMap, icon: MapPin, path: '/live-tracking?view=3d' },
    { label: t.home.quickPnr, icon: Ticket, path: '/pnr' },
    { label: t.home.quickStationBoard, icon: TrainFront, path: '/station' },
    { label: t.home.quickBetween, icon: Shuffle, path: '/search?tab=between' },
    { label: t.home.quickSchedule, icon: CalendarClock, path: '/train/22436/route' },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Hero Section with Search & India Map Preview */}
      <section className="grid items-stretch gap-6 lg:grid-cols-12">
        <div className="app-card flex flex-col justify-between rounded-xl border border-[#EAEAEA] bg-[#FFF0E3]/45 p-5 sm:p-8 lg:col-span-7 dark:border-[#2E2E2E] dark:bg-[#1E1915]">
          <div>
            <div className="text-xs font-semibold text-[#F07818]">
              {t.tagline} · {t.demoBadge}
            </div>
            <h1 className="mt-2.5 text-2xl font-bold leading-tight tracking-tight text-[#292929] sm:text-4xl dark:text-[#F2F2F2]">
              {t.home.heroTitle}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#555555] sm:text-base dark:text-[#B5B5B5]">
              {t.home.heroSubtitle}
            </p>

            {/* Primary Search Form with Suggestions — Von Restorff primary focal CTA */}
            <form onSubmit={handleSearchSubmit} className="relative mt-6">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                  <input
                    type="text"
                    value={query}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.home.searchPlaceholder}
                    className="min-h-[48px] w-full rounded-xl border border-[#EAEAEA] bg-white py-3 pr-4 pl-10 text-sm text-[#292929] placeholder:text-[#777777] focus:border-[#F07818] focus:outline-none focus:ring-2 focus:ring-[#F07818]/20 dark:border-[#3A3A3A] dark:bg-[#141414] dark:text-[#F2F2F2]"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-press inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F07818] px-6 text-sm font-semibold text-white hover:bg-[#D4650F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2"
                >
                  <span>{t.actions.search}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {showSuggestions && suggestions.length > 0 && (
                <div className="app-elevated absolute right-0 left-0 z-30 mt-2 rounded-xl border border-[#EAEAEA] bg-white p-1.5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
                  {suggestions.map((item) => (
                    <button
                      key={item.number}
                      type="button"
                      onMouseDown={() => {
                        addRecentSearch(item.number);
                        openDetails(item.number);
                      }}
                      className="btn-press flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-[#FFF0E3] dark:hover:bg-[#2B1D12]"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-mono font-semibold tabular-nums text-[#F07818]">
                          {item.number}
                        </span>
                        <span className="mx-2 text-[#777777]">·</span>
                        <span className="text-[#292929] dark:text-[#F2F2F2]">{item.name}</span>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[#777777] dark:text-[#A3A3A3]">
                        {item.sourceCode} → {item.destinationCode}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </form>

            {recentSearches.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#777777] dark:text-[#A3A3A3]">{t.home.recentSearches}:</span>
                {recentSearches.slice(0, 4).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => navigate(`/search?q=${encodeURIComponent(item)}`)}
                    className="btn-press rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 font-medium text-[#292929] hover:border-[#F07818] hover:text-[#F07818] dark:border-[#3A3A3A] dark:bg-[#141414] dark:text-[#F2F2F2]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#EAEAEA] pt-4 dark:border-[#2E2E2E]">
            <button
              type="button"
              onClick={() => navigate('/live-tracking?train=22436&view=3d')}
              className="btn-press inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#F07818] bg-white px-5 text-sm font-semibold text-[#F07818] hover:bg-[#FFF0E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:bg-[#141414] dark:hover:bg-[#2B1D12]"
            >
              <Compass className="h-4 w-4" />
              <span>{t.actions.open3DTracking}</span>
            </button>
            <PWAInstallButton />
          </div>
        </div>

        {/* Right Preview Card: India Railway Network Map */}
        <div className="app-card flex flex-col rounded-xl border border-[#EAEAEA] bg-white p-4 lg:col-span-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
                {t.home.indiaMapPreview}
              </h2>
              <p className="text-xs text-[#777777] dark:text-[#A3A3A3]">
                {allTrains.length} {t.home.demoRoutesLabel} · {t.simulatedBadge}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/live-tracking?view=map')}
              className="shrink-0 text-xs font-semibold text-[#F07818] hover:underline"
            >
              {t.nav.liveTracking} →
            </button>
          </div>
          {primaryLiveStatus && (
            <IndiaRailwayMap
              selectedTrain={primaryLiveStatus}
              allTrains={liveStatuses}
              onSelectTrain={(num) => navigate(`/live-tracking?train=${num}&view=map`)}
              cameraMode="top"
              compact
            />
          )}
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-[#292929] dark:text-[#F2F2F2]">
          {t.home.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.path}
                type="button"
                onClick={() => navigate(action.path)}
                className="app-card btn-press flex min-h-[100px] flex-col items-start justify-between rounded-xl border border-[#EAEAEA] bg-white p-4 text-left hover:border-[#F07818] hover:bg-[#FFF0E3]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:border-[#2E2E2E] dark:bg-[#1D1D1D] dark:hover:bg-[#2B1D12]/60"
              >
                <Icon className="h-5 w-5 text-[#F07818]" />
                <span className="mt-3 text-xs font-semibold leading-snug text-[#292929] dark:text-[#F2F2F2]">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Vande Bharat Trains */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {t.home.featuredVandeBharat}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/search?category=Vande%20Bharat')}
            className="shrink-0 text-xs font-semibold text-[#F07818] hover:underline"
          >
            {t.actions.viewDetails} →
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vandeBharatTrains.map((train) => (
            <TrainCard
              key={train.number}
              train={train}
              onOpenDetails={openDetails}
              onOpenTracking={openTracking}
            />
          ))}
        </div>
      </section>

      {/* Featured Express Trains */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {t.home.featuredExpress}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/search?category=Superfast')}
            className="shrink-0 text-xs font-semibold text-[#F07818] hover:underline"
          >
            {t.actions.viewDetails} →
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {expressTrains.map((train) => (
            <TrainCard
              key={train.number}
              train={train}
              onOpenDetails={openDetails}
              onOpenTracking={openTracking}
            />
          ))}
        </div>
      </section>

      {/* Recently Viewed & Favourites */}
      {(favouriteTrainObjects.length > 0 || recentTrainObjects.length > 0) && (
        <section className="grid gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
                {t.home.favouriteTrains}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/favourites')}
                className="text-xs font-semibold text-[#F07818] hover:underline"
              >
                {t.nav.myTrains} →
              </button>
            </div>
            <div className="space-y-2.5">
              {favouriteTrainObjects.map((tr) => (
                <button
                  key={tr.number}
                  type="button"
                  onClick={() => openDetails(tr.number)}
                  className="app-card btn-press flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-3.5 text-left hover:border-[#F07818] dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold tabular-nums text-[#F07818]">
                      {tr.number} · {tr.category}
                    </div>
                    <div className="truncate text-sm font-medium text-[#292929] dark:text-[#F2F2F2]">
                      {tr.name}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[#777777] dark:text-[#A3A3A3]">
                    {tr.sourceCode} → {tr.destinationCode}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
                {t.home.recentlyViewed}
              </h2>
            </div>
            <div className="space-y-2.5">
              {recentTrainObjects.map((tr) => (
                <button
                  key={tr.number}
                  type="button"
                  onClick={() => openTracking(tr.number)}
                  className="app-card btn-press flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-3.5 text-left hover:border-[#F07818] dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold tabular-nums text-[#F07818]">
                      {tr.number} · {tr.duration}
                    </div>
                    <div className="truncate text-sm font-medium text-[#292929] dark:text-[#F2F2F2]">
                      {tr.name}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-[#F07818]">
                    {t.actions.liveTrack} →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Platform Info Cards */}
      <section className="app-card rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] p-6 dark:border-[#2E2E2E] dark:bg-[#191919]">
        <h2 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
          {t.home.infoTitle}
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold text-[#F07818]">{t.home.infoSimulatedTitle}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#555555] dark:text-[#A3A3A3]">
              {t.home.infoSimulatedBody}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#F07818]">{t.home.infoGuestTitle}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#555555] dark:text-[#A3A3A3]">
              {t.home.infoGuestBody}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#F07818]">{t.home.info3DTitle}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#555555] dark:text-[#A3A3A3]">
              {t.home.info3DBody}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
