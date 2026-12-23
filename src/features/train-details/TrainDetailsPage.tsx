import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Compass,
  Route,
  Utensils,
} from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { trainService } from '@/src/services/railway/train.service';
import type { TrainDetails } from '@/src/types/railway';
import { TrackingSkeleton } from '@/src/components/common/Skeletons';

interface TrainDetailsPageProps {
  trainNumber: string;
  navigate: (to: string) => void;
  goBack: () => void;
}

export const TrainDetailsPage: React.FC<TrainDetailsPageProps> = ({
  trainNumber,
  navigate,
  goBack,
}) => {
  const { t, isFavourite, toggleFavourite, addRecentTrain } = useApp();
  const [train, setTrain] = useState<TrainDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    trainService.getDetails(trainNumber).then((data) => {
      if (!active) return;
      setTrain(data);
      if (data) addRecentTrain(data.number);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [trainNumber, addRecentTrain]);

  if (loading) return <TrackingSkeleton />;

  if (!train) {
    return (
      <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-10 text-center dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <h1 className="text-lg font-semibold text-[#292929] dark:text-[#F2F2F2]">
          {trainNumber} — {t.search.noResults}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/search')}
          className="btn-press mt-4 min-h-[48px] rounded-xl bg-[#F07818] px-6 text-sm font-semibold text-white hover:bg-[#D4650F]"
        >
          {t.nav.search}
        </button>
      </div>
    );
  }

  const saved = isFavourite(train.number);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={goBack}
        className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[#777777] hover:text-[#F07818] dark:text-[#A3A3A3]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t.actions.back}</span>
      </button>

      {/* Main Header Card */}
      <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#777777] dark:text-[#A3A3A3]">
              <span className="font-mono font-semibold tabular-nums text-[#F07818]">
                {train.number}
              </span>
              <span aria-hidden="true">·</span>
              <span>{train.category}</span>
              <span aria-hidden="true">·</span>
              <span>
                {train.zone} {t.details.zoneLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.demoBadge}</span>
            </div>
            <h1 className="mt-1.5 break-words text-2xl font-bold text-[#292929] sm:text-3xl dark:text-[#F2F2F2]">
              {train.name}
            </h1>
            <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
              {train.trainType} · {train.sourceName} ({train.sourceCode}) →{' '}
              {train.destinationName} ({train.destinationCode})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => toggleFavourite(train.number)}
              className={`btn-press inline-flex min-h-[48px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 text-sm font-semibold ${
                saved
                  ? 'border-[#F07818]/50 bg-[#FFF0E3] text-[#F07818] dark:bg-[#2B1D12]'
                  : 'border-[#F07818] bg-white text-[#F07818] hover:bg-[#FFF0E3] dark:bg-[#1D1D1D]'
              }`}
            >
              {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              <span>{saved ? t.actions.removeFavourite : t.actions.addFavourite}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/live-tracking?train=${train.number}&view=3d`)}
              className="btn-press inline-flex min-h-[48px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#F07818] px-5 text-sm font-semibold text-white hover:bg-[#D4650F]"
            >
              <Compass className="h-4 w-4" />
              <span>{t.actions.open3DTracking}</span>
            </button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#EAEAEA] pt-5 sm:grid-cols-3 lg:grid-cols-5 dark:border-[#2E2E2E]">
          <div>
            <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">{t.details.duration}</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
              {train.duration}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">{t.details.totalDistance}</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
              {train.distanceKm} km
            </div>
          </div>
          <div>
            <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">{t.details.totalStops}</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
              {train.route.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">{t.details.avgSpeed}</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
              {train.averageSpeedKmh} km/h
            </div>
          </div>
          <div>
            <div className="text-xs text-[#777777] dark:text-[#A3A3A3]">{t.details.catering}</div>
            <div className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#292929] dark:text-[#F2F2F2]">
              <Utensils className="h-3.5 w-3.5 text-[#F07818]" />
              <span>{train.pantryAvailable ? t.details.pantryYes : t.details.pantryNo}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Running Days & Coach Configuration */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
          <h2 className="text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {t.details.runningDays}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
              const active = train.runningDays.includes(day);
              return (
                <span
                  key={day}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    active
                      ? 'bg-[#FFF0E3] text-[#F07818] dark:bg-[#2B1D12]'
                      : 'bg-[#F7F7F7] text-[#AAAAAA] line-through dark:bg-[#242424] dark:text-[#555555]'
                  }`}
                >
                  {day}
                </span>
              );
            })}
          </div>
        </div>

        <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
          <h2 className="text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {t.details.coachConfig}
          </h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {train.coachComposition.map((coach, idx) => (
              <span
                key={`${coach}-${idx}`}
                className="rounded-lg border border-[#EAEAEA] bg-[#F7F7F7] px-2.5 py-1 font-mono text-xs font-medium text-[#292929] dark:border-[#3A3A3A] dark:bg-[#242424] dark:text-[#F2F2F2]"
              >
                {coach}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Timetable Preview Table */}
      <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {t.details.timetable}
          </h2>
          <button
            type="button"
            onClick={() => navigate(`/train/${train.number}/route`)}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#F07818] hover:underline"
          >
            <Route className="h-3.5 w-3.5" />
            <span>{t.actions.viewRoute} →</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAEAEA] text-xs font-medium text-[#777777] dark:border-[#2E2E2E] dark:text-[#A3A3A3]">
                <th className="py-2.5 pr-4">{t.details.stop}</th>
                <th className="py-2.5 pr-4">{t.details.station}</th>
                <th className="py-2.5 pr-4">{t.details.arrival}</th>
                <th className="py-2.5 pr-4">{t.details.departure}</th>
                <th className="py-2.5 pr-4">{t.details.halt}</th>
                <th className="py-2.5 pr-4">{t.details.distance}</th>
                <th className="py-2.5">{t.details.platform}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2E2E2E]">
              {train.route.map((stop) => (
                <tr key={stop.stationCode} className="hover:bg-[#F7F7F7]/70 dark:hover:bg-[#242424]/60">
                  <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#777777]">
                    {stop.stopNumber}
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => navigate(`/station?code=${stop.stationCode}`)}
                      className="text-left hover:text-[#F07818]"
                    >
                      <span className="font-medium text-[#292929] dark:text-[#F2F2F2]">
                        {stop.stationName}
                      </span>{' '}
                      <span className="font-mono text-xs text-[#777777]">({stop.stationCode})</span>
                    </button>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#292929] dark:text-[#F2F2F2]">
                    {stop.scheduledArrival}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#292929] dark:text-[#F2F2F2]">
                    {stop.scheduledDeparture}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#777777]">
                    {stop.haltMinutes > 0 ? `${stop.haltMinutes}m` : '—'}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#777777]">
                    {stop.distanceKm} km
                  </td>
                  <td className="py-3 text-xs text-[#777777] dark:text-[#A3A3A3]">
                    {stop.platformPlaceholder}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
