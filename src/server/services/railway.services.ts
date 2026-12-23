import { CACHE_TTL_MS, sharedApiCache } from '../utils/cache.ts';
import { AppApiError } from '../utils/errors.ts';
import { railRadarAdapter } from '../providers/railradar.adapter.ts';
import { qrailAdapter } from '../providers/qrail.adapter.ts';
import type { AdapterResult } from '../providers/provider.types.ts';
import type {
  ApiSuccessResponse,
  EndpointCapability,
} from '../types/api.types.ts';

function toSuccess<T>(
  result: AdapterResult<T>,
  cached: boolean,
  cachedAtIso: string | null
): ApiSuccessResponse<T> {
  return {
    success: true,
    data: result.data,
    meta: {
      source: result.source,
      status: cached ? 'CACHED' : result.status,
      lastUpdatedAt: cached ? cachedAtIso ?? result.lastUpdatedAt : result.lastUpdatedAt,
      cached,
      ...(result.stale !== undefined ? { stale: result.stale } : {}),
      verificationState: result.verificationState,
      ...(result.planNote ? { planNote: result.planNote } : {}),
    },
  };
}

/**
 * Only falls back to Qrail when RailRadar fails with a transient/quota error
 * AND Qrail has a verified Free-plan endpoint for the exact same service.
 */
async function runWithSafeFallback<T>(
  primary: () => Promise<AdapterResult<T>>,
  secondary?: () => Promise<AdapterResult<T>>,
  allowSecondary = false
): Promise<AdapterResult<T>> {
  try {
    return await primary();
  } catch (err) {
    const canFallback =
      allowSecondary &&
      secondary &&
      qrailAdapter.isConfigured() &&
      err instanceof AppApiError &&
      err.code !== 'LIVE_CALLS_DISABLED' &&
      err.code !== 'CREDENTIALS_MISSING';

    if (!canFallback) {
      throw err;
    }
    return secondary();
  }
}

export const TrainTrackingService = {
  async getLiveStatus(trainNumber: string, date?: string) {
    const key = `live:${trainNumber}:${date ?? 'today'}`;
    const { value, cached, cachedAtIso } = await sharedApiCache.getOrLoad(
      key,
      CACHE_TTL_MS.liveStatus,
      () =>
        // Qrail Free plan does NOT support Live Running Status -> no fallback
        runWithSafeFallback(() => railRadarAdapter.getLiveTrainStatus(trainNumber, date))
    );
    return toSuccess(value, cached, cachedAtIso);
  },

  async getDelayReport(trainNumber: string) {
    const key = `delay:${trainNumber}`;
    const { value, cached, cachedAtIso } = await sharedApiCache.getOrLoad(
      key,
      CACHE_TTL_MS.delayReport,
      () => runWithSafeFallback(() => railRadarAdapter.getDelayReport(trainNumber))
    );
    return toSuccess(value, cached, cachedAtIso);
  },
};

export const ScheduleService = {
  async getSchedule(trainNumber: string, haltsOnly?: boolean) {
    const key = `schedule:${trainNumber}:${haltsOnly ? 'halts' : 'all'}`;
    const { value, cached, cachedAtIso } = await sharedApiCache.getOrLoad(
      key,
      CACHE_TTL_MS.schedule,
      () =>
        // Qrail Train Details schema not yet verified -> allowSecondary stays false until Phase 4
        runWithSafeFallback(
          () => railRadarAdapter.getTrainSchedule(trainNumber, haltsOnly),
          () => qrailAdapter.getTrainSchedule(trainNumber),
          false
        )
    );
    return toSuccess(value, cached, cachedAtIso);
  },

  async getBetweenStations(fromCode: string, toCode: string, date?: string) {
    const key = `between:${fromCode}:${toCode}:${date ?? 'any'}`;
    const { value, cached, cachedAtIso } = await sharedApiCache.getOrLoad(
      key,
      CACHE_TTL_MS.betweenStations,
      () =>
        runWithSafeFallback(
          () => railRadarAdapter.getTrainsBetweenStations(fromCode, toCode, date),
          () => qrailAdapter.getTrainsBetweenStations(fromCode, toCode),
          false
        )
    );
    return toSuccess(value, cached, cachedAtIso);
  },
};

export const PNRService = {
  async getStatus(pnr: string) {
    // SECURITY / PRIVACY: Never cache PNR responses or store passenger data.
    const result = await runWithSafeFallback(
      () => railRadarAdapter.getPNRStatus(pnr),
      () => qrailAdapter.getPNRStatus(pnr),
      false
    );
    return toSuccess(result, false, null);
  },
};

export const StationBoardService = {
  async getBoard(stationCode: string, windowHours: number) {
    const key = `board:${stationCode}:${windowHours}`;
    const { value, cached, cachedAtIso } = await sharedApiCache.getOrLoad(
      key,
      CACHE_TTL_MS.stationBoard,
      () =>
        // Qrail Free plan does NOT support Live Station Board -> no fallback
        runWithSafeFallback(() => railRadarAdapter.getStationBoard(stationCode, windowHours))
    );
    return toSuccess(value, cached, cachedAtIso);
  },
};

export const SeatAvailabilityService = {
  async getAvailability(params: {
    trainNumber: string;
    fromCode: string;
    toCode: string;
    date: string;
    travelClass: string;
    quota: string;
  }) {
    const key = `avail:${params.trainNumber}:${params.fromCode}:${params.toCode}:${params.date}:${params.travelClass}:${params.quota}`;
    const { value, cached, cachedAtIso } = await sharedApiCache.getOrLoad(
      key,
      CACHE_TTL_MS.availability,
      () => runWithSafeFallback(() => railRadarAdapter.getSeatAvailability(params))
    );
    return toSuccess(value, cached, cachedAtIso);
  },
};

export const FareService = {
  async getFare(params: {
    trainNumber: string;
    fromCode: string;
    toCode: string;
    quota: string;
  }) {
    const key = `fare:${params.trainNumber}:${params.fromCode}:${params.toCode}:${params.quota}`;
    const { value, cached, cachedAtIso } = await sharedApiCache.getOrLoad(
      key,
      CACHE_TTL_MS.fare,
      () => runWithSafeFallback(() => railRadarAdapter.getFareInfo(params))
    );
    return toSuccess(value, cached, cachedAtIso);
  },
};

export function getProviderCapabilityMatrix(): EndpointCapability[] {
  return [...railRadarAdapter.capabilities, ...qrailAdapter.capabilities];
}
