import { fetchBackendApi } from './api-client';
import { mockRailwayProvider } from './railway-provider.mock';
import type { TrainRouteStop } from '@/src/types/railway';

interface ApiScheduleStop {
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
}

interface ApiScheduleResponse {
  trainNumber: string;
  trainName: string | null;
  sourceCode: string | null;
  destinationCode: string | null;
  runningDays: string[];
  coachPosition?: string[];
  stops: ApiScheduleStop[];
}

export function mapApiStopsToRoute(stops: ApiScheduleStop[]): TrainRouteStop[] {
  const filtered = stops.filter((s) => s.isHalt !== false);
  const source = filtered.length > 0 ? filtered : stops;
  return source.map((s, idx) => ({
    stopNumber: s.stopNumber ?? idx + 1,
    stationCode: s.stationCode,
    stationName: s.stationName ?? s.stationCode,
    coordinates: {
      lat: typeof s.latitude === 'number' ? s.latitude : 22.5937,
      lng: typeof s.longitude === 'number' ? s.longitude : 78.9629,
    },
    scheduledArrival: s.arrivalTime ?? '--:--',
    scheduledDeparture: s.departureTime ?? '--:--',
    haltMinutes: s.haltMinutes ?? 0,
    distanceKm: s.distanceKm ?? 0,
    day: s.day ?? 1,
    platformPlaceholder: s.platform ? `PF ${s.platform}` : '—',
  }));
}

export const scheduleService = {
  getRoute: async (trainNumber: string): Promise<TrainRouteStop[]> => {
    const clean = trainNumber.trim();
    if (/^\d{5}$/.test(clean)) {
      const resp = await fetchBackendApi<ApiScheduleResponse>(
        `/api/trains/${encodeURIComponent(clean)}/schedule?haltsOnly=true`,
        { cacheTtlMs: 30 * 60 * 1000 }
      );
      if (resp?.success && resp.data && resp.data.stops.length > 0) {
        return mapApiStopsToRoute(resp.data.stops);
      }
    }
    return mockRailwayProvider.getTrainRoute(trainNumber);
  },
};
