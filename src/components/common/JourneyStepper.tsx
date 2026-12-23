import React from 'react';
import { Check, MapPin } from 'lucide-react';
import type { TrainRouteStop } from '@/src/types/railway';

interface JourneyStepperProps {
  route: TrainRouteStop[];
  currentStopCode: string;
  compact?: boolean;
  onSelectStop?: (code: string) => void;
  selectedStopCode?: string | null;
  labels?: {
    completed: string;
    current: string;
    upcoming: string;
    source: string;
    destination: string;
    arrival: string;
    departure: string;
    halt: string;
    day: string;
  };
}

/**
 * Station route & journey progress Stepper.
 * Clearly distinguishes Completed (solid orange + check), Current (ringed orange focal point),
 * and Upcoming (muted neutral) steps.
 */
export const JourneyStepper: React.FC<JourneyStepperProps> = ({
  route,
  currentStopCode,
  compact = false,
  onSelectStop,
  selectedStopCode,
  labels,
}) => {
  const currentIdx = Math.max(
    0,
    route.findIndex((s) => s.stationCode === currentStopCode)
  );

  return (
    <ol className="relative space-y-0" aria-label="Journey route stepper">
      {route.map((stop, idx) => {
        const isCompleted = idx < currentIdx;
        const isCurrent = idx === currentIdx;
        const isLast = idx === route.length - 1;
        const isFirst = idx === 0;
        const isSelected = stop.stationCode === selectedStopCode;

        const stateLabel = isCompleted
          ? labels?.completed ?? 'Completed'
          : isCurrent
          ? labels?.current ?? 'Current'
          : labels?.upcoming ?? 'Upcoming';

        return (
          <li
            key={stop.stationCode}
            className={`relative flex gap-3.5 ${compact ? 'pb-4 last:pb-0' : 'pb-6 last:pb-0'}`}
          >
            {/* Vertical connector */}
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute top-7 bottom-0 left-[13px] w-[2.5px] rounded-full transition-colors ${
                  isCompleted
                    ? 'bg-[#F07818]'
                    : isCurrent
                    ? 'bg-gradient-to-b from-[#F07818] to-[#EAEAEA] dark:to-[#2E2E2E]'
                    : 'bg-[#EAEAEA] dark:bg-[#2E2E2E]'
                }`}
              />
            )}

            {/* Node circle */}
            <div className="relative z-10 mt-0.5 shrink-0">
              {isCompleted ? (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F07818] text-white">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                </div>
              ) : isCurrent ? (
                <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#F07818] bg-[#FFF0E3] ring-4 ring-[#F07818]/18 dark:bg-[#2B1D12]">
                  <MapPin className="h-3.5 w-3.5 text-[#F07818]" strokeWidth={2.4} />
                </div>
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#EAEAEA] bg-white dark:border-[#3A3A3A] dark:bg-[#1D1D1D]">
                  <span className="h-2 w-2 rounded-full bg-[#CCCCCC] dark:bg-[#555555]" />
                </div>
              )}
            </div>

            {/* Step content */}
            <button
              type="button"
              onClick={() => onSelectStop?.(stop.stationCode)}
              className={`btn-press flex min-w-0 flex-1 flex-col justify-between gap-1.5 rounded-xl border text-left sm:flex-row sm:items-center ${
                compact ? 'px-3 py-2' : 'p-4'
              } ${
                isCurrent
                  ? 'border-[#F07818] bg-[#FFF0E3]/70 dark:bg-[#2B1D12]/80'
                  : isSelected
                  ? 'border-[#FF9A3D] bg-[#FFF0E3]/35 dark:bg-[#241B14]'
                  : isCompleted
                  ? 'border-[#EAEAEA] bg-white dark:border-[#2E2E2E] dark:bg-[#1D1D1D]'
                  : 'border-[#EAEAEA] bg-[#F7F7F7]/50 opacity-85 dark:border-[#2E2E2E] dark:bg-[#181818]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span
                    className={`font-mono font-semibold ${
                      isCompleted || isCurrent
                        ? 'text-[#F07818]'
                        : 'text-[#777777] dark:text-[#A3A3A3]'
                    }`}
                  >
                    {stop.stationCode}
                  </span>
                  <span aria-hidden="true" className="text-[#777777]">·</span>
                  <span
                    className={`font-semibold ${
                      isCurrent
                        ? 'text-[#F07818]'
                        : isCompleted
                        ? 'text-[#292929] dark:text-[#F2F2F2]'
                        : 'text-[#777777] dark:text-[#A3A3A3]'
                    }`}
                  >
                    {stateLabel}
                  </span>
                  {isFirst && (
                    <>
                      <span aria-hidden="true" className="text-[#777777]">·</span>
                      <span className="text-[#777777]">{labels?.source ?? 'Source'}</span>
                    </>
                  )}
                  {isLast && (
                    <>
                      <span aria-hidden="true" className="text-[#777777]">·</span>
                      <span className="text-[#777777]">{labels?.destination ?? 'Destination'}</span>
                    </>
                  )}
                </div>
                <div
                  className={`truncate font-semibold ${
                    compact ? 'text-sm' : 'text-base'
                  } ${
                    isCurrent
                      ? 'text-[#292929] dark:text-white'
                      : isCompleted
                      ? 'text-[#292929] dark:text-[#F2F2F2]'
                      : 'text-[#555555] dark:text-[#B5B5B5]'
                  }`}
                >
                  {stop.stationName}
                </div>
                {!compact && (
                  <div className="mt-0.5 text-xs text-[#777777] dark:text-[#A3A3A3]">
                    {labels?.day ?? 'Day'} {stop.day} · {stop.distanceKm} km · {stop.platformPlaceholder}
                  </div>
                )}
              </div>

              <div
                className={`flex shrink-0 items-center gap-4 text-xs tabular-nums ${
                  compact ? 'font-mono text-[#777777]' : 'sm:text-right'
                }`}
              >
                {compact ? (
                  <span>
                    {stop.scheduledArrival !== 'Source'
                      ? stop.scheduledArrival
                      : stop.scheduledDeparture}
                  </span>
                ) : (
                  <>
                    <div>
                      <div className="text-[11px] text-[#777777]">{labels?.arrival ?? 'Arrival'}</div>
                      <div className="font-mono font-semibold text-[#292929] dark:text-[#F2F2F2]">
                        {stop.scheduledArrival}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#777777]">{labels?.departure ?? 'Departure'}</div>
                      <div className="font-mono font-semibold text-[#292929] dark:text-[#F2F2F2]">
                        {stop.scheduledDeparture}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#777777]">{labels?.halt ?? 'Halt'}</div>
                      <div className="font-mono font-semibold text-[#777777]">
                        {stop.haltMinutes > 0 ? `${stop.haltMinutes}m` : '—'}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </button>
          </li>
        );
      })}
    </ol>
  );
};
