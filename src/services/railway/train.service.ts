import { fetchBackendApi } from './api-client';
import { mapApiStopsToRoute } from './schedule.service';
import { mockRailwayProvider } from './railway-provider.mock';
import type { RailwayProviderInterface } from './railway-provider.interface';
import type {
  BetweenStationsResult,
  LiveTrainStatus,
  TrainCategory,
  TrainDetails,
  TrainSummary,
} from '@/src/types/railway';

const activeProvider: RailwayProviderInterface = mockRailwayProvider;

interface ApiSchedulePayload {
  trainNumber: string;
  trainName: string | null;
  sourceCode: string | null;
  destinationCode: string | null;
  runningDays: string[];
  coachPosition?: string[];
  stops: Array<{
    stopNumber: number | null;
    stationCode: string;
    stationName: string | null;
    arrivalTime: string | null;
    departureTime: string | null;
    haltMinutes: number | null;
    distanceKm: number | null;
    day: number | null;
    platform: string | null;
    isHalt?: boolean | null;
    latitude?: number | null;
    longitude?: number | null;
  }>;
}

interface ApiLivePayload {
  trainNumber: string;
  trainName: string | null;
  currentStationCode: string | null;
  currentStationName: string | null;
  nextStationCode: string | null;
  nextStationName: string | null;
  delayMinutes: number | null;
  latitude: number | null;
  longitude: number | null;
  speedKmh: number | null;
  reportedAt: string | null;
}

export const trainService = {
  isDemoMode: () => activeProvider.isMock,
  search: (query: string, category?: TrainCategory | 'All'): Promise<TrainSummary[]> =>
    activeProvider.searchTrains(query, category),
  getFeatured: (): Promise<TrainSummary[]> => activeProvider.getFeaturedTrains(),

  getDetails: async (trainNumber: string): Promise<TrainDetails | null> => {
    const clean = trainNumber.trim();
    const fallback = await activeProvider.getTrainDetails(clean);

    if (/^\d{5}$/.test(clean)) {
      const resp = await fetchBackendApi<ApiSchedulePayload>(
        `/api/trains/${encodeURIComponent(clean)}/schedule?haltsOnly=true`,
        { cacheTtlMs: 30 * 60 * 1000 }
      );
      if (resp?.success && resp.data && resp.data.stops.length > 0) {
        const route = mapApiStopsToRoute(resp.data.stops);
        const first = route[0];
        const last = route[route.length - 1];
        const dist = last?.distanceKm ?? fallback?.distanceKm ?? 0;
        const name = resp.data.trainName ?? fallback?.name ?? `Train ${clean}`;
        const isVB = /vande bharat/i.test(name);

        if (fallback) {
          return {
            ...fallback,
            name,
            sourceCode: resp.data.sourceCode ?? first?.stationCode ?? fallback.sourceCode,
            sourceName: first?.stationName ?? fallback.sourceName,
            destinationCode:
              resp.data.destinationCode ?? last?.stationCode ?? fallback.destinationCode,
            destinationName: last?.stationName ?? fallback.destinationName,
            departureTime: first?.scheduledDeparture ?? fallback.departureTime,
            arrivalTime: last?.scheduledArrival ?? fallback.arrivalTime,
            distanceKm: dist || fallback.distanceKm,
            totalStops: route.length,
            runningDays:
              resp.data.runningDays.length > 0 ? resp.data.runningDays : fallback.runningDays,
            coachComposition:
              resp.data.coachPosition && resp.data.coachPosition.length > 0
                ? resp.data.coachPosition
                : fallback.coachComposition,
            route,
            dataSource: 'LIVE_API',
          };
        }

        return {
          number: clean,
          name,
          category: isVB ? 'Vande Bharat' : 'Express',
          trainType: isVB ? 'Vande Bharat Express' : 'Express',
          modelType: isVB ? 'vande-bharat' : 'express',
          sourceCode: resp.data.sourceCode ?? first?.stationCode ?? 'NDLS',
          sourceName: first?.stationName ?? 'Origin',
          destinationCode: resp.data.destinationCode ?? last?.stationCode ?? 'NDLS',
          destinationName: last?.stationName ?? 'Destination',
          departureTime: first?.scheduledDeparture ?? '--:--',
          arrivalTime: last?.scheduledArrival ?? '--:--',
          duration: '—',
          distanceKm: dist,
          totalStops: route.length,
          runningDays: resp.data.runningDays.length > 0 ? resp.data.runningDays : ['Daily'],
          isFeatured: false,
          dataSource: 'LIVE_API',
          zone: 'IR',
          averageSpeedKmh: 0,
          maxSpeedKmh: isVB ? 160 : 130,
          coachComposition: resp.data.coachPosition ?? [],
          route,
          pantryAvailable: false,
          cateringNote: 'Check official IRCTC catering details.',
        };
      }
    }

    return fallback;
  },

  getLiveStatus: async (trainNumber: string): Promise<LiveTrainStatus | null> => {
    const fallback = await activeProvider.getLiveTrainStatus(trainNumber);
    const clean = trainNumber.trim();
    if (/^\d{5}$/.test(clean) && fallback) {
      const resp = await fetchBackendApi<ApiLivePayload>(
        `/api/trains/${encodeURIComponent(clean)}/live`,
        { cacheTtlMs: 60_000 }
      );
      if (resp?.success && resp.data && resp.meta?.status !== 'UNAVAILABLE') {
        const d = resp.data;
        const delay = d.delayMinutes ?? fallback.delayMinutes;
        return {
          ...fallback,
          trainName: d.trainName ?? fallback.trainName,
          currentStationCode: d.currentStationCode ?? fallback.currentStationCode,
          currentStationName: d.currentStationName ?? fallback.currentStationName,
          nextStationCode: d.nextStationCode ?? fallback.nextStationCode,
          nextStationName: d.nextStationName ?? fallback.nextStationName,
          delayMinutes: delay,
          statusCode: delay > 0 ? 'DELAYED' : 'ON_TIME',
          positionConfidence:
            resp.meta?.status === 'LIVE_REPORTED' ? 'LIVE_REPORTED' : 'ESTIMATED',
          currentCoordinates:
            typeof d.latitude === 'number' && typeof d.longitude === 'number'
              ? { lat: d.latitude, lng: d.longitude }
              : fallback.currentCoordinates,
          currentSpeedKmh: d.speedKmh ?? fallback.currentSpeedKmh,
          lastUpdated: d.reportedAt ?? resp.meta?.lastUpdatedAt ?? new Date().toISOString(),
          dataSource: 'LIVE_API',
        };
      }
    }
    return fallback;
  },

  getAllLiveStatuses: (): Promise<LiveTrainStatus[]> =>
    activeProvider.getAllLiveStatuses(),

  getBetweenStations: (
    fromCode: string,
    toCode: string,
    journeyDate?: string
  ): Promise<BetweenStationsResult[]> =>
    activeProvider.getTrainsBetweenStations(fromCode, toCode, journeyDate),
};
