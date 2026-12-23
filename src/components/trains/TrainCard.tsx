import React from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Clock, Compass } from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import type { TrainSummary } from '@/src/types/railway';

interface TrainCardProps {
  train: TrainSummary;
  onOpenDetails: (trainNumber: string) => void;
  onOpenTracking: (trainNumber: string) => void;
}

export const TrainCard: React.FC<TrainCardProps> = ({
  train,
  onOpenDetails,
  onOpenTracking,
}) => {
  const { t, isFavourite, toggleFavourite } = useApp();
  const saved = isFavourite(train.number);

  return (
    <article className="app-card flex flex-col justify-between rounded-xl border border-[#EAEAEA] bg-white p-5 transition-colors hover:border-[#F07818]/50 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#777777] dark:text-[#A3A3A3]">
              <span className="font-mono font-semibold tabular-nums text-[#F07818]">
                {train.number}
              </span>
              <span aria-hidden="true">·</span>
              <span>{train.category}</span>
              <span aria-hidden="true">·</span>
              <span>{t.demoBadge}</span>
            </div>
            <h3 className="mt-1.5 break-words text-base font-semibold leading-snug text-[#292929] dark:text-[#F2F2F2]">
              {train.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => toggleFavourite(train.number)}
            aria-label={saved ? t.actions.removeFavourite : t.actions.addFavourite}
            className={`btn-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] ${
              saved
                ? 'border-[#F07818]/50 bg-[#FFF0E3] text-[#F07818] dark:bg-[#2B1D12]'
                : 'border-[#EAEAEA] text-[#777777] hover:border-[#F07818] hover:text-[#F07818] dark:border-[#2E2E2E] dark:text-[#A3A3A3]'
            }`}
          >
            {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
        </div>

        {/* Route timeline summary */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EAEAEA] pt-3.5 dark:border-[#2E2E2E]">
          <div className="min-w-0">
            <div className="font-mono text-sm font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
              {train.departureTime}
            </div>
            <div className="truncate text-xs text-[#777777] dark:text-[#A3A3A3]">
              {train.sourceCode}
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-center px-1">
            <div className="flex items-center gap-1 text-[11px] tabular-nums text-[#777777] dark:text-[#A3A3A3]">
              <Clock className="h-3 w-3 shrink-0" />
              <span className="whitespace-nowrap">{train.duration}</span>
            </div>
            <div className="mt-1 flex w-full items-center">
              <div className="h-px flex-1 bg-[#EAEAEA] dark:bg-[#3A3A3A]" />
              <ArrowRight className="mx-1 h-3 w-3 shrink-0 text-[#F07818]" />
              <div className="h-px flex-1 bg-[#EAEAEA] dark:bg-[#3A3A3A]" />
            </div>
            <div className="mt-0.5 whitespace-nowrap text-[11px] tabular-nums text-[#777777] dark:text-[#A3A3A3]">
              {train.distanceKm} km · {train.totalStops} {t.home.stopsLabel}
            </div>
          </div>

          <div className="min-w-0 text-right">
            <div className="font-mono text-sm font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
              {train.arrivalTime}
            </div>
            <div className="truncate text-xs text-[#777777] dark:text-[#A3A3A3]">
              {train.destinationCode}
            </div>
          </div>
        </div>
      </div>

      {/* Von Restorff: secondary outlined Details vs single primary filled Live Track */}
      <div className="mt-4 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onOpenDetails(train.number)}
          className="btn-press inline-flex min-h-[48px] flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-[#F07818]/40 bg-white px-3 text-sm font-semibold text-[#F07818] hover:border-[#F07818] hover:bg-[#FFF0E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] dark:bg-[#1D1D1D] dark:hover:bg-[#2B1D12]"
        >
          {t.actions.viewDetails}
        </button>
        <button
          type="button"
          onClick={() => onOpenTracking(train.number)}
          className="btn-press inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#F07818] px-3 text-sm font-semibold text-white hover:bg-[#D4650F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818] focus-visible:ring-offset-2"
        >
          <Compass className="h-4 w-4 shrink-0" />
          <span>{t.actions.liveTrack}</span>
        </button>
      </div>
    </article>
  );
};
