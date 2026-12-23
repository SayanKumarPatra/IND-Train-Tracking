import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Box,
  Clock,
  Map as MapIcon,
  Pause,
  Play,
  Route,
} from 'lucide-react';
import { useApp } from '@/src/contexts/AppContext';
import { trainService } from '@/src/services/railway/train.service';
import type { CameraMode, LiveTrainStatus, MapDisplayMode } from '@/src/types/railway';
import { Train3DViewport } from '@/src/components/train-3d/Train3DViewport';
import { IndiaRailwayMap } from '@/src/components/maps/IndiaRailwayMap';
import { LiquidTabs } from '@/src/components/common/LiquidTabs';
import { BottomSheet } from '@/src/components/common/BottomSheet';
import { PullToRefresh, RefreshButton } from '@/src/components/common/PullToRefresh';
import { TrackingSkeleton } from '@/src/components/common/Skeletons';
import { JourneyStepper } from '@/src/components/common/JourneyStepper';
import { interpolateAlongRoute } from '@/src/utils/indiaGeo';

interface LiveTrackingPageProps {
  initialTrainNumber?: string | null;
  initialView?: string | null;
  navigate: (to: string) => void;
}

export const LiveTrackingPage: React.FC<LiveTrackingPageProps> = ({
  initialTrainNumber,
  initialView,
  navigate,
}) => {
  const { t, preferences, isFavourite, toggleFavourite, addRecentTrain } = useApp();

  const [catalog, setCatalog] = useState<Array<{ trainNumber: string; trainName: string }>>([]);
  const [selectedTrain, setSelectedTrain] = useState<LiveTrainStatus | null>(null);
  const [selectedNumber, setSelectedNumber] = useState(initialTrainNumber || '22436');
  const [viewMode, setViewMode] = useState<MapDisplayMode>(
    initialView === 'map' || initialView === '3d' ? initialView : preferences.defaultMapView
  );
  const [cameraMode, setCameraMode] = useState<CameraMode>(preferences.defaultCameraMode);
  const [isPlaying, setIsPlaying] = useState(false);
  const [followTrain, setFollowTrain] = useState(true);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const statuses = useMemo(() => (selectedTrain ? [selectedTrain] : []), [selectedTrain]);

  const loadStatuses = useCallback(async (isInitial = false, trainNum?: string) => {
    const target = (trainNum ?? selectedNumber).trim();
    if (isInitial) setLoading(true);
    else setRefreshing(true);

    const [trainList, live] = await Promise.all([
      trainService.search('', 'All'),
      trainService.getLiveStatus(target),
    ]);

    setCatalog(trainList.map((tr) => ({ trainNumber: tr.number, trainName: tr.name })));
    setSelectedTrain(live);
    if (live) {
      setProgress(Math.max(0, Math.min(1, live.progressPercent / 100)));
    }
    setLoading(false);
    setRefreshing(false);
  }, [selectedNumber]);

  useEffect(() => {
    void loadStatuses(true, initialTrainNumber || selectedNumber);
  }, []);

  useEffect(() => {
    if (initialTrainNumber && initialTrainNumber !== selectedNumber) {
      setSelectedNumber(initialTrainNumber);
      void loadStatuses(false, initialTrainNumber);
    }
  }, [initialTrainNumber]);

  useEffect(() => {
    if (initialView === 'map' || initialView === '3d') {
      setViewMode(initialView);
    }
  }, [initialView]);

  useEffect(() => {
    if (viewMode !== 'map' || !isPlaying || !preferences.animationsEnabled) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev + 0.008) % 1);
    }, 500);
    return () => window.clearInterval(timer);
  }, [viewMode, isPlaying, preferences.animationsEnabled]);

  const interpolated = useMemo(() => {
    if (!selectedTrain) return null;
    return interpolateAlongRoute(selectedTrain.route, progress);
  }, [selectedTrain, progress]);

  if (loading) return <TrackingSkeleton />;

  const handleSelectTrain = (num: string) => {
    setSelectedNumber(num);
    addRecentTrain(num);
    navigate(`/live-tracking?train=${num}&view=${viewMode}`);
    void loadStatuses(false, num);
  };

  if (!selectedTrain || !interpolated || selectedTrain.route.length < 2) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-semibold text-[#F07818]">{t.unavailableBadge}</div>
            <h1 className="mt-1 text-2xl font-bold text-[#292929] sm:text-3xl dark:text-[#F2F2F2]">
              {t.tracking.title}
            </h1>
            <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
              Live running telemetry is currently unavailable for train {selectedNumber}. Demo data has been removed.
            </p>
          </div>
          <select
            value={selectedNumber}
            onChange={(e) => handleSelectTrain(e.target.value)}
            aria-label={t.tracking.selectTrain}
            className="min-h-[48px] max-w-full rounded-xl border border-[#EAEAEA] bg-white px-3.5 text-sm font-medium text-[#292929] focus:border-[#F07818] focus:outline-none dark:border-[#3A3A3A] dark:bg-[#1D1D1D] dark:text-[#F2F2F2]"
          >
            {catalog.map((s) => (
              <option key={s.trainNumber} value={s.trainNumber}>
                {s.trainNumber} — {s.trainName}
              </option>
            ))}
          </select>
        </div>

        <section className="app-card rounded-xl border border-[#EAEAEA] bg-white p-6 text-center dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
          <MapIcon className="mx-auto h-9 w-9 text-[#F07818]" />
          <p className="mt-3 text-sm text-[#555555] dark:text-[#B5B5B5]">
            No live running status returned by the connected railway API for this train right now.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void loadStatuses(false, selectedNumber)}
              disabled={refreshing}
              className="btn-press min-h-[44px] rounded-xl bg-[#F07818] px-5 text-sm font-semibold text-white hover:bg-[#D4650F] disabled:opacity-60"
            >
              {refreshing ? t.actions.refreshing : t.actions.refresh}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/train/${selectedNumber}/route`)}
              className="btn-press min-h-[44px] rounded-xl border border-[#F07818] px-5 text-sm font-semibold text-[#F07818] hover:bg-[#FFF0E3] dark:hover:bg-[#2B1D12]"
            >
              {t.actions.viewRoute}
            </button>
          </div>
        </section>
      </div>
    );
  }

  const saved = isFavourite(selectedTrain.trainNumber);
  const travelledKm = Math.round(selectedTrain.totalDistanceKm * progress);
  const remainingKm = Math.max(0, selectedTrain.totalDistanceKm - travelledKm);
  const progressPct = Math.round(progress * 100);

  // Shared train info & stepper content (used in Desktop Right Panel AND Mobile Bottom Sheet)
  const renderInfoPanelContent = () => (
    <div className="space-y-4">
      <div className="border-b border-[#EAEAEA] pb-3.5 dark:border-[#2E2E2E]">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#777777] dark:text-[#A3A3A3]">
          <span className="font-mono font-semibold tabular-nums text-[#F07818]">
            {selectedTrain.trainNumber}
          </span>
          <span aria-hidden="true">·</span>
          <span>{selectedTrain.category}</span>
          <span aria-hidden="true">·</span>
          <span>
            {selectedTrain.positionConfidence === 'LIVE_REPORTED'
              ? t.liveReportedBadge
              : t.estimatedBadge}
          </span>
        </div>
        <h2 className="mt-1 text-lg font-bold leading-snug text-[#292929] dark:text-[#F2F2F2]">
          {selectedTrain.trainName}
        </h2>
        <p className="mt-0.5 text-xs text-[#777777] dark:text-[#A3A3A3]">
          {selectedTrain.sourceCode} → {selectedTrain.destinationCode}
        </p>
      </div>

      {/* Von Restorff focal station card */}
      <div className="rounded-xl border border-[#F07818]/45 bg-[#FFF0E3]/65 p-3.5 dark:bg-[#2B1D12]/80">
        <div className="text-xs font-semibold text-[#F07818]">
          {t.tracking.currentStation}
        </div>
        <div className="mt-0.5 text-base font-bold text-[#292929] dark:text-white">
          {interpolated.previousStop.stationName} ({interpolated.previousStop.stationCode})
        </div>
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#555555] dark:text-[#D1C1B3]">
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#F07818]" />
          <span className="truncate">
            {t.tracking.nextStation}:{' '}
            <strong>{interpolated.nextStop.stationName}</strong>
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-[#292929] dark:text-[#F2F2F2]">
            {t.tracking.journeyProgress}
          </span>
          <span className="font-mono font-semibold tabular-nums text-[#F07818]">
            {progressPct}%
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F7F7F7] dark:bg-[#242424]">
          <div
            className="h-full rounded-full bg-[#F07818] transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${Math.max(0.02, progress)})` }}
          />
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 border-y border-[#EAEAEA] py-3.5 dark:border-[#2E2E2E]">
        <div>
          <div className="text-[11px] text-[#777777] dark:text-[#A3A3A3]">{t.tracking.delay}</div>
          <div
            className={`mt-0.5 text-sm font-semibold tabular-nums ${
              selectedTrain.delayMinutes > 10
                ? 'text-[#DC2626]'
                : 'text-[#292929] dark:text-[#F2F2F2]'
            }`}
          >
            {selectedTrain.delayMinutes === 0
              ? t.tracking.onTime
              : `${selectedTrain.delayMinutes} ${t.tracking.minsLate}`}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-[#777777] dark:text-[#A3A3A3]">{t.tracking.estimatedArrival}</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F07818]">
            {selectedTrain.estimatedArrivalNext}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-[#777777] dark:text-[#A3A3A3]">{t.tracking.distanceTravelled}</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
            {travelledKm} km
          </div>
        </div>
        <div>
          <div className="text-[11px] text-[#777777] dark:text-[#A3A3A3]">{t.tracking.remainingDistance}</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
            {remainingKm} km
          </div>
        </div>
        <div>
          <div className="text-[11px] text-[#777777] dark:text-[#A3A3A3]">{t.tracking.scheduledArrival}</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
            {selectedTrain.scheduledArrivalNext}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-[#777777] dark:text-[#A3A3A3]">{t.tracking.lastUpdated}</div>
          <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm font-semibold tabular-nums text-[#292929] dark:text-[#F2F2F2]">
            <Clock className="h-3.5 w-3.5 text-[#F07818]" />
            {selectedTrain.lastUpdated}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => toggleFavourite(selectedTrain.trainNumber)}
          className={`btn-press inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-sm font-semibold ${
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
          onClick={() => navigate(`/train/${selectedTrain.trainNumber}/route`)}
          className="btn-press inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#F07818] px-3 text-sm font-semibold text-white hover:bg-[#D4650F]"
        >
          <Route className="h-4 w-4" />
          <span>{t.actions.viewRoute}</span>
        </button>
      </div>

      {/* Compact Station Journey Stepper */}
      <div className="pt-2">
        <h3 className="mb-3 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]">
          {t.details.timetable}
        </h3>
        <JourneyStepper
          route={selectedTrain.route}
          currentStopCode={interpolated.previousStop.stationCode}
          compact
          onSelectStop={(code) => navigate(`/station?code=${code}`)}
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
      </div>
    </div>
  );

  return (
    <PullToRefresh
      onRefresh={() => loadStatuses(false)}
      pullLabel={t.actions.pullToRefresh}
      releaseLabel={t.actions.releaseToRefresh}
      refreshingLabel={t.actions.refreshing}
    >
      <div className="space-y-5 pb-32 lg:pb-0">
        {/* Header & Toolbar */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs font-semibold text-[#F07818]">
              {t.tracking.dataStatus}:{' '}
              {selectedTrain.positionConfidence === 'LIVE_REPORTED'
                ? t.liveReportedBadge
                : t.estimatedBadge}
            </div>
            <h1 className="mt-1 text-2xl font-bold text-[#292929] sm:text-3xl dark:text-[#F2F2F2]">
              {t.tracking.title}
            </h1>
            <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
              {t.tracking.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedTrain.trainNumber}
              onChange={(e) => handleSelectTrain(e.target.value)}
              aria-label={t.tracking.selectTrain}
              className="min-h-[48px] max-w-full rounded-xl border border-[#EAEAEA] bg-white px-3.5 text-sm font-medium text-[#292929] focus:border-[#F07818] focus:outline-none focus:ring-2 focus:ring-[#F07818]/20 dark:border-[#3A3A3A] dark:bg-[#1D1D1D] dark:text-[#F2F2F2]"
            >
              {catalog.map((s) => (
                <option key={s.trainNumber} value={s.trainNumber}>
                  {s.trainNumber} — {s.trainName}
                </option>
              ))}
            </select>

            <LiquidTabs<MapDisplayMode>
              id="tracking-view-mode"
              size="sm"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: '3d', label: t.actions.view3D, icon: <Box className="h-3.5 w-3.5" /> },
                { value: 'map', label: t.actions.mapView, icon: <MapIcon className="h-3.5 w-3.5" /> },
              ]}
            />

            {/* Desktop Refresh Button */}
            <div className="hidden lg:block">
              <RefreshButton
                onClick={() => void loadStatuses(false)}
                refreshing={refreshing}
                label={t.actions.refresh}
              />
            </div>
          </div>
        </div>

        {/* Desktop: Side-by-side Large Stage (left) + Train Info Panel (right) */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {viewMode === '3d' ? (
              <Train3DViewport
                status={selectedTrain}
                cameraMode={cameraMode}
                onCameraModeChange={setCameraMode}
                isPlaying={isPlaying}
                onTogglePlay={() => setIsPlaying((p) => !p)}
                followTrain={followTrain}
                onToggleFollow={() => setFollowTrain((f) => !f)}
                progress={progress}
                onProgressTick={setProgress}
              />
            ) : (
              <div className="space-y-3">
                <IndiaRailwayMap
                  selectedTrain={selectedTrain}
                  allTrains={statuses}
                  onSelectTrain={handleSelectTrain}
                  cameraMode={cameraMode}
                  onCameraModeChange={setCameraMode}
                  progressOverride={progress}
                />
                <div className="app-card flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-3.5 dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#EAEAEA] px-4 text-xs font-semibold text-[#292929] hover:border-[#F07818] hover:text-[#F07818] dark:border-[#3A3A3A] dark:text-[#F2F2F2]"
                    >
                      {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>{isPlaying ? t.actions.pause : t.actions.play}</span>
                    </button>
                    <span className="text-xs text-[#777777] dark:text-[#A3A3A3]">
                      {t.tracking.currentSpeed}:{' '}
                      <strong className="font-mono tabular-nums text-[#292929] dark:text-[#F2F2F2]">
                        {selectedTrain.currentSpeedKmh} km/h
                      </strong>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={progressPct}
                    onChange={(e) => setProgress(Number(e.target.value) / 100)}
                    aria-label={t.tracking.journeyProgress}
                    className="h-2 w-full accent-[#F07818] sm:w-48"
                  />
                </div>
              </div>
            )}

            <p className="text-xs text-[#777777] dark:text-[#A3A3A3]">
              {t.tracking.modelNotice}
            </p>
          </div>

          {/* Desktop Right Side Info Panel (lg+) */}
          <aside className="app-card hidden max-h-[600px] overflow-y-auto rounded-xl border border-[#EAEAEA] bg-white p-5 lg:col-span-4 lg:block dark:border-[#2E2E2E] dark:bg-[#1D1D1D]">
            {refreshing ? <TrackingSkeleton /> : renderInfoPanelContent()}
          </aside>
        </div>

        {/* Mobile/Tablet (<1024px) Draggable 3-Snap-Point Bottom Sheet */}
        <BottomSheet
          open
          persistent
          initialSnap="peek"
          bottomOffset={64}
          title={`${selectedTrain.trainNumber} · ${t.tracking.trainInfoSheet}`}
        >
          {refreshing ? <TrackingSkeleton /> : renderInfoPanelContent()}
        </BottomSheet>
      </div>
    </PullToRefresh>
  );
};
