import { fetchBackendApi } from './api-client';
import { mapApiStopsToRoute } from './schedule.service';
import { RAILWAY_TRAIN_CATALOG } from '@/src/data/catalog/trains';
import type {
  BetweenStationsResult,
  LiveTrainStatus,
  TrainCategory,
  TrainDetails,
  TrainSummary,
} from '@/src/types/railway';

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

interface ApiBetweenItem {
  trainNumber: string;
  trainName: string | null;
  fromCode: string;
  toCode: string;
  departureTime: string | null;
  arrivalTime: string | null;
  duration: string | null;
  distanceKm: number | null;
  runningDays: string[];
}

export const trainService = {
  isDemoMode: () => false,

  search: async (query: string, category: TrainCategory | 'All' = 'All'): Promise<TrainSummary[]> => {
    const q = query.trim().toLowerCase();
    return RAILWAY_TRAIN_CATALOG.filter((train) => {
      const catMatch = category === 'All' || train.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        train.number.toLowerCase().includes(q) ||
        train.name.toLowerCase().includes(q) ||
        train.sourceCode.toLowerCase().includes(q) ||
        train.sourceName.toLowerCase().includes(q) ||
        train.destinationCode.toLowerCase().includes(q) ||
        train.destinationName.toLowerCase().includes(q)
      );
    });
  },

  getFeatured: async (): Promise<TrainSummary[]> =>
    RAILWAY_TRAIN_CATALOG.filter((t) => t.isFeatured),

  getDetails: async (trainNumber: string): Promise<TrainDetails | null> => {
    const clean = trainNumber.trim();
    if (!/^\d{5}$/.test(clean)) return null;

    const resp = await fetchBackendApi<ApiSchedulePayload>(
      `/api/trains/${encodeURIComponent(clean)}/schedule?haltsOnly=true`,
      { cacheTtlMs: 30 * 60 * 1000 }
    );
    if (!resp?.success || !resp.data || resp.data.stops.length === 0) {
      return null;
    }

    const route = mapApiStopsToRoute(resp.data.stops);
    const first = route[0];
    const last = route[route.length - 1];
    const catalogMatch = RAILWAY_TRAIN_CATALOG.find((t) => t.number === clean);
    const name = resp.data.trainName ?? catalogMatch?.name ?? `Train ${clean}`;
    const isVB = /vande bharat/i.test(name);
    const isRaj = /rajdhani/i.test(name);

    return {
      number: clean,
      name,
      category: isVB ? 'Vande Bharat' : isRaj ? 'Rajdhani' : catalogMatch?.category ?? 'Express',
      trainType: isVB ? 'Vande Bharat Express' : isRaj ? 'Rajdhani Express' : 'Express',
      modelType: isVB ? 'vande-bharat' : 'express',
      sourceCode: resp.data.sourceCode ?? first?.stationCode ?? '—',
      sourceName: first?.stationName ?? '—',
      destinationCode: resp.data.destinationCode ?? last?.stationCode ?? '—',
      destinationName: last?.stationName ?? '—',
      departureTime: first?.scheduledDeparture ?? '--:--',
      arrivalTime: last?.scheduledArrival ?? '--:--',
      duration: catalogMatch?.duration ?? '—',
      distanceKm: last?.distanceKm ?? catalogMatch?.distanceKm ?? 0,
      totalStops: route.length,
      runningDays: resp.data.runningDays,
      isFeatured: catalogMatch?.isFeatured ?? false,
      dataSource: 'LIVE_API',
      zone: 'IR',
      averageSpeedKmh: 0,
      maxSpeedKmh: isVB ? 160 : 130,
      coachComposition: resp.data.coachPosition ?? [],
      route,
      pantryAvailable: false,
      cateringNote: 'Refer to official IRCTC catering details.',
    };
  },

  getLiveStatus: async (trainNumber: string): Promise<LiveTrainStatus | null> => {
    const clean = trainNumber.trim();
    if (!/^\d{5}$/.test(clean)) return null;

    const [liveResp, details] = await Promise.all([
      fetchBackendApi<ApiLivePayload>(`/api/trains/${encodeURIComponent(clean)}/live`, {
        cacheTtlMs: 60_000,
      }),
      trainService.getDetails(clean),
    ]);

    if (!liveResp?.success || !liveResp.data || liveResp.meta?.status === 'UNAVAILABLE') {
      return null;
    }

    const d = liveResp.data;
    const route = details?.route ?? [];
    const totalDistanceKm = details?.distanceKm ?? 0;
    const delay = d.delayMinutes ?? 0;
    const first = route[0];
    const last = route[route.length - 1];
    const coords =
      typeof d.latitude === 'number' && typeof d.longitude === 'number'
        ? { lat: d.latitude, lng: d.longitude }
        : first?.coordinates ?? { lat: 22.5937, lng: 78.9629 };

    return {
      trainNumber: clean,
      trainName: d.trainName ?? details?.name ?? `Train ${clean}`,
      category: details?.category ?? 'Express',
      modelType: details?.modelType ?? (/vande bharat/i.test(d.trainName ?? '') ? 'vande-bharat' : 'express'),
      sourceCode: details?.sourceCode ?? first?.stationCode ?? '—',
      sourceName: details?.sourceName ?? first?.stationName ?? '—',
      destinationCode: details?.destinationCode ?? last?.stationCode ?? '—',
      destinationName: details?.destinationName ?? last?.stationName ?? '—',
      currentStationCode: d.currentStationCode ?? first?.stationCode ?? '—',
      currentStationName: d.currentStationName ?? first?.stationName ?? '—',
      previousStationCode: d.currentStationCode ?? first?.stationCode ?? '—',
      previousStationName: d.currentStationName ?? first?.stationName ?? '—',
      nextStationCode: d.nextStationCode ?? last?.stationCode ?? '—',
      nextStationName: d.nextStationName ?? last?.stationName ?? '—',
      delayMinutes: delay,
      statusCode: delay > 0 ? 'DELAYED' : 'ON_TIME',
      positionConfidence:
        liveResp.meta?.status === 'LIVE_REPORTED' ? 'LIVE_REPORTED' : 'ESTIMATED',
      scheduledArrivalNext: '—',
      estimatedArrivalNext: '—',
      distanceTravelledKm: 0,
      remainingDistanceKm: totalDistanceKm,
      totalDistanceKm,
      progressPercent: 0,
      currentCoordinates: coords,
      currentSpeedKmh: d.speedKmh ?? 0,
      bearingDegrees: 0,
      lastUpdated: d.reportedAt ?? liveResp.meta?.lastUpdatedAt ?? new Date().toISOString(),
      dataSource: 'LIVE_API',
      route,
    };
  },

  getAllLiveStatuses: async (): Promise<LiveTrainStatus[]> => [],

  getBetweenStations: async (
    fromCode: string,
    toCode: string,
    journeyDate?: string
  ): Promise<BetweenStationsResult[]> => {
    const from = fromCode.trim().toUpperCase();
    const to = toCode.trim().toUpperCase();
    if (!from || !to || from === to) return [];
    const qs = new URLSearchParams({ from, to });
    if (journeyDate) qs.set('date', journeyDate);

    const resp = await fetchBackendApi<ApiBetweenItem[]>(
      `/api/trains/between-stations?${qs.toString()}`,
      { cacheTtlMs: 15 * 60 * 1000 }
    );
    if (!resp?.success || !Array.isArray(resp.data)) return [];

    return resp.data.map((item) => {
      const name = item.trainName ?? `Train ${item.trainNumber}`;
      const isVB = /vande bharat/i.test(name);
      return {
        train: {
          number: item.trainNumber,
          name,
          category: isVB ? 'Vande Bharat' : 'Express',
          trainType: isVB ? 'Vande Bharat Express' : 'Express',
          modelType: isVB ? 'vande-bharat' : 'express',
          sourceCode: item.fromCode,
          sourceName: item.fromCode,
          destinationCode: item.toCode,
          destinationName: item.toCode,
          departureTime: item.departureTime ?? '--:--',
          arrivalTime: item.arrivalTime ?? '--:--',
          duration: item.duration ?? '—',
          distanceKm: item.distanceKm ?? 0,
          totalStops: 0,
          runningDays: item.runningDays,
          isFeatured: false,
          dataSource: 'LIVE_API',
        },
        fromStop: {
          stopNumber: 1,
          stationCode: item.fromCode,
          stationName: item.fromCode,
          coordinates: { lat: 22.5937, lng: 78.9629 },
          scheduledArrival: '--:--',
          scheduledDeparture: item.departureTime ?? '--:--',
          haltMinutes: 0,
          distanceKm: 0,
          day: 1,
          platformPlaceholder: '—',
        },
        toStop: {
          stopNumber: 2,
          stationCode: item.toCode,
          stationName: item.toCode,
          coordinates: { lat: 22.5937, lng: 78.9629 },
          scheduledArrival: item.arrivalTime ?? '--:--',
          scheduledDeparture: '--:--',
          haltMinutes: 0,
          distanceKm: item.distanceKm ?? 0,
          day: 1,
          platformPlaceholder: '—',
        },
        segmentDuration: item.duration ?? '—',
        segmentDistanceKm: item.distanceKm ?? 0,
        dataSource: 'LIVE_API',
      };
    });
  },
};
