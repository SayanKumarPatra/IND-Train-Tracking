import React, { useEffect, useState } from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { trainService } from '@/src/services/railway/train.service';
import type { LiveTrainStatus, TrainDetails } from '@/src/types/railway';
import { JourneyStepper } from '@/src/components/common/JourneyStepper';
import { TrackingSkeleton } from '@/src/components/common/Skeletons';

interface TrainRoutePageProps {
  trainNumber: string;
  navigate: (to: string) => void;
  goBack: () => void;
}

export const TrainRoutePage: React.FC<TrainRoutePageProps> = ({
  trainNumber,
  navigate,
  goBack,
}) => {
  const { t } = useApp();
  const [train, setTrain] = useState<TrainDetails | null>(null);
  const [status, setStatus] = useState<LiveTrainStatus | null>(null);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      trainService.getDetails(trainNumber),
      trainService.getLiveStatus(trainNumber),
    ]).then(([details, live]) => {
      if (!active) return;
      setTrain(details);
      setStatus(live);
      setSelectedCode(live?.currentStationCode ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [trainNumber]);

  if (loading) return <TrackingSkeleton />;

  if (!train || !status) {
    return (
      <div className="app-card rounded-xl border border-[#EAEAEA] bg-white p-10 text-center dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <p className="text-sm text-[#777777]">{t.search.noResults}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[#777777] hover:text-[#F07818]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.actions.back}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate(`/live-tracking?train=${train.number}&view=3d`)}
          className="btn-press inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#F07818] px-5 text-sm font-semibold text-white hover:bg-[#D4650F]"
        >
          <Compass className="h-4 w-4" />
          <span>{t.actions.open3DTracking}</span>
        </button>
      </div>

      {/* Route Summary Header */}
      <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <div className="text-xs font-semibold text-[#F07818]">
          {t.details.fullRouteTitle} · {t.simulatedBadge}
        </div>
        <h1 className="mt-1 break-words text-2xl font-bold text-[#292929] dark:text-[#F2F2F2]">
          {train.number} — {train.name}
        </h1>
        <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs text-[#777777] dark:text-[#A3A3A3]">
          <span>
            {train.sourceName} → {train.destinationName}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{train.distanceKm} km</span>
          <span aria-hidden="true">·</span>
          <span>
            {train.route.length} {t.home.stopsLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>{train.duration}</span>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-[#777777] dark:text-[#A3A3A3]">{t.tracking.journeyProgress}</span>
            <span className="font-mono font-semibold tabular-nums text-[#F07818]">
              {status.progressPercent}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F7F7F7] dark:bg-[#242424]">
            <div
              className="h-full origin-left rounded-full bg-[#F07818] transition-transform duration-300"
              style={{ transform: `scaleX(${Math.max(0.02, status.progressPercent / 100)})` }}
            />
          </div>
        </div>
      </section>

      {/* Upgraded Journey Stepper */}
      <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-5 sm:p-6 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
        <JourneyStepper
          route={train.route}
          currentStopCode={status.currentStationCode}
          selectedStopCode={selectedCode}
          onSelectStop={setSelectedCode}
          labels={{
            completed: t.stepper.completed,
            current: t.stepper.current,
            upcoming: t.stepper.upcoming,
            source: t.stepper.source,
            destination: t.stepper.destination,
            arrival: t.details.arrival,
            departure: t.details.departure,
            halt: t.details.halt,
            day: t.details.day,
          }}
        />
      </section>
    </div>
  );
};
