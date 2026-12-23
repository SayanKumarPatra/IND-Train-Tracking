import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Building2,
  CalendarClock,
  ChevronRight,
  Clock,
  Map as MapIcon,
  Megaphone,
  Route,
  Search,
  Star,
  Ticket,
  TrainFront,
  X,
  XCircle,
} from 'lucide-react';
import vandeBharatHeroImg from '@/src/assets/images/vande_bharat_hero_1798045869784.jpg';
import expressThumbImg from '@/src/assets/images/indian_express_thumb_1798045870865.jpg';
import { useApp } from '@/src/contexts/AppContext';
import { trainService } from '@/src/services/railway/train.service';
import type { LiveTrainStatus, TrainSummary } from '@/src/types/railway';
import { IndiaRailNetworkBanner } from '@/src/components/maps/IndiaRailNetworkBanner';
import { LiquidTabs } from '@/src/components/common/LiquidTabs';
import { DashboardSkeleton } from '@/src/components/common/Skeletons';
import { PWAInstallButton } from '@/src/components/common/PWAControls';

interface HomeDashboardPageProps {
  navigate: (to: string) => void;
}

type FeaturedCategory = 'express' | 'vande-bharat';

export const HomeDashboardPage: React.FC<HomeDashboardPageProps> = ({ navigate }) => {
  const { t, favourites, recentTrains, addRecentSearch, addRecentTrain } = useApp();

  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [allTrains, setAllTrains] = useState<TrainSummary[]>([]);
  const [liveStatuses, setLiveStatuses] = useState<LiveTrainStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [featuredTab, setFeaturedTab] = useState<FeaturedCategory>('express');
  const [showUpdatesModal, setShowUpdatesModal] = useState(false);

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

  useEffect(() => {
    if (!showUpdatesModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUpdatesModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showUpdatesModal]);

  const statusMap = useMemo(() => {
    const map: Record<string, LiveTrainStatus> = {};
    for (const s of liveStatuses) map[s.trainNumber] = s;
    return map;
  }, [liveStatuses]);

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
    () => allTrains.filter((tr) => tr.category === 'Vande Bharat'),
    [allTrains]
  );

  const expressTrains = useMemo(
    () =>
      allTrains.filter(
        (tr) =>
          tr.category === 'Rajdhani' ||
          tr.category === 'Superfast' ||
          tr.category === 'Express'
      ),
    [allTrains]
  );

  const visibleFeatured = featuredTab === 'vande-bharat' ? vandeBharatTrains : expressTrains;

  const favouriteTrainObjects = useMemo(
    () =>
      favourites
        .map((num) => allTrains.find((tr) => tr.number === num))
        .filter((tr): tr is TrainSummary => Boolean(tr))
        .slice(0, 3),
    [allTrains, favourites]
  );

  const recentTrainObjects = useMemo(
    () =>
      recentTrains
        .map((num) => allTrains.find((tr) => tr.number === num))
        .filter((tr): tr is TrainSummary => Boolean(tr))
        .slice(0, 3),
    [allTrains, recentTrains]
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

  const quickServices = [
    {
      id: 'live-status',
      label: t.home.qaLiveStatus,
      icon: TrainFront,
      onClick: () => navigate('/live-tracking'),
    },
    {
      id: 'between',
      label: t.home.qaBetweenStations,
      icon: ArrowLeftRight,
      onClick: () => navigate('/search?tab=between'),
    },
    {
      id: 'schedule',
      label: t.home.qaScheduleRoute,
      icon: Route,
      onClick: () => navigate('/train/22436/route'),
    },
    {
      id: 'pnr',
      label: t.home.qaPnr,
      icon: Ticket,
      onClick: () => navigate('/pnr'),
    },
    {
      id: 'station',
      label: t.home.qaStationBoard,
      icon: Building2,
      onClick: () => navigate('/station'),
    },
    {
      id: 'updates',
      label: t.home.qaUpdates,
      icon: Megaphone,
      onClick: () => {
        const el = document.getElementById('railway-updates');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        else setShowUpdatesModal(true);
      },
    },
    {
      id: 'network',
      label: t.home.qaRailNetwork,
      icon: MapIcon,
      onClick: () => navigate('/live-tracking?view=map'),
    },
    {
      id: 'my-trains',
      label: t.home.qaMyTrains,
      icon: Star,
      onClick: () => navigate('/favourites'),
    },
  ];

  // Honest API-unavailable railway update cards (zero fabricated real-time counts)
  const updateCards = [
    {
      id: 'cancelled',
      label: t.home.cancelledTrains,
      icon: XCircle,
      iconWrap: 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#3A1E1E]',
      cardBg: 'bg-[#FFF5F5] border-[#FADEDE] dark:bg-[#231919] dark:border-[#3D2727]',
    },
    {
      id: 'diverted',
      label: t.home.divertedTrains,
      icon: AlertTriangle,
      iconWrap: 'bg-[#FFF7E6] text-[#D97706] dark:bg-[#382914]',
      cardBg: 'bg-[#FFFBF0] border-[#F6E4BE] dark:bg-[#231E15] dark:border-[#3D3321]',
    },
    {
      id: 'rescheduled',
      label: t.home.rescheduledTrains,
      icon: CalendarClock,
      iconWrap: 'bg-[#F0FDF4] text-[#16A34A] dark:bg-[#173021]',
      cardBg: 'bg-[#F3FCF6] border-[#CFEAD8] dark:bg-[#18221B] dark:border-[#253B2C]',
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* ── 1. Compact Premium Hero Banner + Integrated Floating Search Bar ── */}
      <section className="relative">
        <div className="relative overflow-hidden rounded-[20px] border border-[#EAEAEA] bg-[#FFF8F1] dark:border-[#2E2E2E] dark:bg-[#1B1917]">
          {/* Photorealistic Vande Bharat Express Background */}
          <img
            src={vandeBharatHeroImg}
            alt="Vande Bharat Express"
            className="h-[158px] w-full object-cover object-[78%_56%] sm:h-[210px] lg:h-[238px]"
            loading="eager"
          />

          {/* Clean matte left fade so dark typography pops effortlessly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFFDF9] via-[#FFFDF9]/90 to-transparent sm:via-[#FFFDF9]/75 dark:from-[#161616] dark:via-[#161616]/88 dark:to-transparent"
          />

          {/* Signature top-right orange curve accent matching reference */}
          <svg
            viewBox="0 0 220 90"
            className="pointer-events-none absolute top-0 right-0 h-14 w-36 sm:h-20 sm:w-56"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M28 0C92 8 158 34 220 78V0H28Z"
              fill="#F07818"
              fillOpacity="0.16"
            />
            <path
              d="M84 0C132 10 180 28 220 56"
              stroke="#F07818"
              strokeWidth="6"
              strokeLinecap="round"
              strokeOpacity="0.88"
            />
          </svg>

          {/* Hero Copy */}
          <div className="absolute inset-0 flex flex-col justify-center px-4 pb-6 sm:px-8 sm:pb-8 lg:px-10">
            <h1 className="max-w-[230px] font-display text-[25px] font-extrabold leading-[1.1] tracking-tight text-[#292929] sm:max-w-md sm:text-[36px] lg:text-[42px] dark:text-[#F5F5F5]">
              {t.home.heroHeadline}
            </h1>
            <p className="mt-1.5 text-[13.5px] font-bold tracking-[0.01em] text-[#F07818] sm:mt-2 sm:text-[17px]">
              {t.home.heroShortSub}
            </p>
            <div className="mt-3 hidden sm:flex sm:items-center sm:gap-2">
              <span className="inline-flex items-center rounded-full border border-[#F3D5BA] bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#F07818] dark:border-[#4A311C] dark:bg-[#241B14]">
                {t.demoBadge}
              </span>
              <PWAInstallButton className="!min-h-[34px] !rounded-full !px-3.5 !text-xs" />
            </div>
          </div>
        </div>

        {/* ── 2. Prominent Overlapping Pill Search Bar ── */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative z-20 mx-2 -mt-6 sm:mx-6 sm:-mt-7 lg:mx-auto lg:max-w-3xl"
        >
          <div className="flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white p-1.5 pl-4 shadow-[0_8px_24px_rgba(41,41,41,0.08)] transition-shadow focus-within:border-[#F07818] focus-within:ring-2 focus-within:ring-[#F07818]/20 dark:border-[#363636] dark:bg-[#1D1D1D] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
            <Search className="h-[18px] w-[18px] shrink-0 text-[#777777] dark:text-[#A3A3A3]" strokeWidth={2.1} />
            <input
              type="text"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.home.searchShortPlaceholder}
              aria-label={t.home.searchShortPlaceholder}
              className="min-h-[42px] w-full min-w-0 bg-transparent text-[14px] font-medium text-[#292929] placeholder:text-[#777777] focus:outline-none sm:min-h-[46px] sm:text-[15px] dark:text-[#F2F2F2] dark:placeholder:text-[#9E9E9E]"
            />
            <button
              type="submit"
              aria-label={t.actions.search}
              className="btn-press inline-flex h-[42px] w-[58px] shrink-0 items-center justify-center rounded-full bg-[#F07818] text-white shadow-[0_4px_10px_rgba(240,120,24,0.28)] hover:bg-[#D9680E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2 sm:h-[46px] sm:w-auto sm:gap-2 sm:px-6"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={2.3} />
              <span className="hidden text-sm font-semibold sm:inline">{t.actions.search}</span>
            </button>
          </div>

          {/* Search Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="app-elevated absolute right-0 left-0 z-30 mt-2 rounded-2xl border border-[#EAEAEA] bg-white p-1.5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
              >
                {suggestions.map((item) => (
                  <button
                    key={item.number}
                    type="button"
                    onMouseDown={() => {
                      addRecentSearch(item.number);
                      openDetails(item.number);
                    }}
                    className="btn-press flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-[#FFF0E3] dark:hover:bg-[#2B1D12]"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-mono font-semibold tabular-nums text-[#F07818]">
                        {item.number}
                      </span>
                      <span className="mx-2 text-[#EAEAEA] dark:text-[#444]">|</span>
                      <span className="font-medium text-[#292929] dark:text-[#F2F2F2]">
                        {item.name}
                      </span>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-[#777777] dark:text-[#A3A3A3]">
                      {item.sourceCode}
                      <ArrowRight className="h-3 w-3" />
                      {item.destinationCode}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </section>

      {/* ── 3. Quick Access Features — 4-Column Grid (8 Services) ── */}
      <section aria-label={t.home.quickActionsTitle}>
        <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-8">
          {quickServices.map((service) => {
            const Icon = service.icon;
            return (
              <button
                key={service.id}
                type="button"
                onClick={service.onClick}
                className="app-card btn-press group flex min-h-[92px] min-w-0 flex-col items-center justify-center rounded-[14px] border border-[#EAEAEA] bg-white px-1.5 py-2.5 text-center transition-colors hover:border-[#F07818] hover:bg-[#FFF9F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] sm:min-h-[108px] sm:px-3 sm:py-3.5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D] dark:hover:border-[#F07818] dark:hover:bg-[#261E17]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0E3] text-[#F07818] transition-transform duration-150 group-hover:scale-105 sm:h-11 sm:w-11 dark:bg-[#2E2014]">
                  <Icon className="h-[22px] w-[22px] sm:h-6 sm:w-6" strokeWidth={1.95} />
                </div>
                <span className="mt-2 line-clamp-2 text-[10.5px] font-semibold leading-[1.24] text-[#292929] sm:text-[12px] dark:text-[#EFEFEF]">
                  {service.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── 4 & 5. India Rail Network Banner + Today's Railway Updates (balanced on desktop) ── */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7">
          <IndiaRailNetworkBanner onOpenMap={() => navigate('/live-tracking?view=map')} />
        </div>

        {/* Today's Railway Updates — Honest API-Unavailable State (ZERO fabricated counts) */}
        <section
          id="railway-updates"
          className="app-card flex flex-col justify-between rounded-[18px] border border-[#EAEAEA] bg-white p-4 sm:p-5 lg:col-span-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <TrainFront className="h-5 w-5 shrink-0 text-[#F07818]" strokeWidth={2} />
              <h2 className="truncate font-display text-[15.5px] font-bold text-[#292929] sm:text-[17px] dark:text-[#F5F5F5]">
                {t.home.updatesTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowUpdatesModal(true)}
              className="btn-press inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#F07818] hover:bg-[#FFF0E3] dark:hover:bg-[#2B1D12]"
            >
              <span>{t.home.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-3 gap-2 sm:gap-2.5">
            {updateCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setShowUpdatesModal(true)}
                  className={`btn-press flex min-w-0 flex-col items-center justify-between rounded-[13px] border px-2 py-3 text-center transition-colors hover:border-[#F07818]/60 sm:px-2.5 ${card.cardBg}`}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${card.iconWrap}`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
                  </div>
                  <span className="mt-2 line-clamp-2 text-[10.5px] font-semibold leading-tight text-[#292929] sm:text-[11.5px] dark:text-[#EAEAEA]">
                    {card.label}
                  </span>
                  <span className="mt-1.5 font-mono text-[11px] font-semibold tracking-wide text-[#777777] dark:text-[#A3A3A3]">
                    —
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EAEAEA] pt-2.5 text-[11px] text-[#777777] dark:border-[#2E2E2E] dark:text-[#A3A3A3]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#F07818]" strokeWidth={2} />
              <span>{t.home.updatesUnavailableTitle}</span>
            </span>
            <span className="shrink-0 rounded-md bg-[#F7F7F7] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#777777] dark:bg-[#2A2A2A] dark:text-[#B5B5B5]">
              {t.unavailableBadge}
            </span>
          </div>
        </section>
      </div>

      {/* ── 6. Featured Trains (Express / Vande Bharat Liquid Tabs) ── */}
      <section>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrainFront className="h-5 w-5 text-[#F07818]" strokeWidth={2} />
            <h2 className="font-display text-[17px] font-bold text-[#292929] sm:text-[19px] dark:text-[#F5F5F5]">
              {t.home.featuredTitle}
            </h2>
          </div>

          <LiquidTabs<FeaturedCategory>
            id="home-featured-trains"
            size="sm"
            value={featuredTab}
            onChange={setFeaturedTab}
            options={[
              { value: 'express', label: t.home.tabExpress },
              { value: 'vande-bharat', label: t.home.tabVandeBharat },
            ]}
          />
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visibleFeatured.map((train) => {
            const st = statusMap[train.number];
            const thumbSrc =
              featuredTab === 'vande-bharat' || train.modelType === 'vande-bharat'
                ? vandeBharatHeroImg
                : expressThumbImg;
            const isDelayed = st && st.delayMinutes > 0;
            const badgeText =
              st && (st.statusCode === 'ESTIMATED' || st.positionConfidence === 'ESTIMATED')
                ? t.estimatedBadge
                : t.demoBadge;

            return (
              <button
                key={train.number}
                type="button"
                onClick={() => openDetails(train.number)}
                className="app-card btn-press group flex w-full items-center gap-3 rounded-[16px] border border-[#EAEAEA] bg-white p-2.5 text-left transition-colors hover:border-[#F07818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] sm:p-3 dark:border-[#2E2E2E] dark:bg-[#1D1D1D] dark:hover:border-[#F07818]"
              >
                {/* Train Thumbnail */}
                <div className="h-[64px] w-[86px] shrink-0 overflow-hidden rounded-[11px] bg-[#F7F7F7] sm:h-[70px] sm:w-[96px] dark:bg-[#262626]">
                  <img
                    src={thumbSrc}
                    alt={train.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Train Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex shrink-0 items-center rounded-md bg-[#F07818] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-white">
                      {train.number}
                    </span>
                    <span className="inline-flex shrink-0 items-center rounded-md bg-[#FFF0E3] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#C95C06] dark:bg-[#2E2014] dark:text-[#FFA95C]">
                      {badgeText}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-[13.5px] font-bold text-[#292929] sm:text-[14.5px] dark:text-[#F2F2F2]">
                    {train.name}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] font-medium text-[#777777] dark:text-[#A3A3A3]">
                    <span className="font-mono font-semibold text-[#292929] dark:text-[#D9D9D9]">
                      {train.sourceCode}
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-[#F07818]" strokeWidth={2.2} />
                    <span className="font-mono font-semibold text-[#292929] dark:text-[#D9D9D9]">
                      {train.destinationCode}
                    </span>
                    {isDelayed && (
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] font-semibold text-[#DC2626]">
                        +{st.delayMinutes}m
                      </span>
                    )}
                  </div>
                </div>

                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[#777777] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#F07818]"
                  strokeWidth={2.2}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* ── 7. Compact Saved & Recently Viewed Strip (preserves existing home features) ── */}
      {(favouriteTrainObjects.length > 0 || recentTrainObjects.length > 0) && (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="app-card rounded-[16px] border border-[#EAEAEA] bg-white p-4 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#292929] dark:text-[#F2F2F2]">
                <Star className="h-4 w-4 text-[#F07818]" strokeWidth={2} />
                <span>{t.home.favouriteTrains}</span>
              </h3>
              <button
                type="button"
                onClick={() => navigate('/favourites')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F07818] hover:underline"
              >
                <span>{t.nav.myTrains}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-2">
              {favouriteTrainObjects.map((tr) => (
                <button
                  key={tr.number}
                  type="button"
                  onClick={() => openTracking(tr.number)}
                  className="btn-press flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-[#F7F7F7]/65 px-3 py-2 text-left hover:border-[#F07818] hover:bg-[#FFF0E3]/50 dark:border-[#2E2E2E] dark:bg-[#242424]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] font-bold tabular-nums text-[#F07818]">
                      {tr.number}
                    </div>
                    <div className="truncate text-xs font-semibold text-[#292929] dark:text-[#F2F2F2]">
                      {tr.name}
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#F07818]">
                    {t.actions.liveTrack}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="app-card rounded-[16px] border border-[#EAEAEA] bg-white p-4 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#292929] dark:text-[#F2F2F2]">
                <Clock className="h-4 w-4 text-[#F07818]" strokeWidth={2} />
                <span>{t.home.recentlyViewed}</span>
              </h3>
            </div>
            <div className="space-y-2">
              {recentTrainObjects.map((tr) => (
                <button
                  key={tr.number}
                  type="button"
                  onClick={() => openDetails(tr.number)}
                  className="btn-press flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-[#F7F7F7]/65 px-3 py-2 text-left hover:border-[#F07818] hover:bg-[#FFF0E3]/50 dark:border-[#2E2E2E] dark:bg-[#242424]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] font-bold tabular-nums text-[#F07818]">
                      {tr.number}
                    </div>
                    <div className="truncate text-xs font-semibold text-[#292929] dark:text-[#F2F2F2]">
                      {tr.name}
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#777777] dark:text-[#A3A3A3]">
                    {tr.sourceCode}
                    <ArrowRight className="h-3 w-3" />
                    {tr.destinationCode}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Railway Updates Info Modal (honest API unavailable notice) */}
      <AnimatePresence>
        {showUpdatesModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowUpdatesModal(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="updates-modal-title"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="app-elevated w-full max-w-md rounded-t-3xl border border-[#EAEAEA] bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-2xl dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-[#F07818]" />
                  <h3
                    id="updates-modal-title"
                    className="text-base font-bold text-[#292929] dark:text-[#F5F5F5]"
                  >
                    {t.home.updatesUnavailableTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowUpdatesModal(false)}
                  aria-label={t.actions.close}
                  className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:hover:bg-[#2A2A2A]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#555555] dark:text-[#B5B5B5]">
                {t.home.updatesUnavailableBody}
              </p>
              <button
                type="button"
                onClick={() => setShowUpdatesModal(false)}
                className="btn-press mt-5 min-h-[48px] w-full rounded-[12px] bg-[#F07818] text-sm font-semibold text-white hover:bg-[#D9680E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818]"
              >
                {t.actions.close}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
