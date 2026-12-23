import { fetchBackendApi } from './api-client';
import { RAILWAY_STATIONS, STATION_BY_CODE } from '@/src/data/catalog/stations';
import type { Station, StationBoardResponse } from '@/src/types/railway';

interface ApiStationBoardPayload {
  stationCode: string;
  stationName: string | null;
  entries: Array<{
    trainNumber: string;
    trainName: string | null;
    scheduledArrival: string | null;
    expectedArrival: string | null;
    scheduledDeparture: string | null;
    expectedDeparture: string | null;
    delayMinutes: number | null;
    platform: string | null;
    statusText: string | null;
  }>;
}

export const stationService = {
  search: async (query: string): Promise<Station[]> => {
    const q = query.trim().toLowerCase();
    if (!q) return RAILWAY_STATIONS;
    return RAILWAY_STATIONS.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.state.toLowerCase().includes(q)
    );
  },

  getBoard: async (stationCode: string): Promise<StationBoardResponse | null> => {
    const clean = stationCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{1,6}$/.test(clean)) return null;

    const resp = await fetchBackendApi<ApiStationBoardPayload>(
      `/api/stations/${encodeURIComponent(clean)}/board`,
      { cacheTtlMs: 90_000 }
    );
    if (!resp?.success || !resp.data) return null;

    const stationMeta: Station = STATION_BY_CODE[clean] ?? {
      code: clean,
      name: resp.data.stationName ?? clean,
      city: resp.data.stationName ?? clean,
      state: 'India',
      zone: 'IR',
      coordinates: { lat: 22.5937, lng: 78.9629 },
      platformsCount: 0,
      isMajorJunction: false,
    };

    return {
      station: {
        ...stationMeta,
        name: resp.data.stationName ?? stationMeta.name,
      },
      entries: resp.data.entries.map((e) => {
        const delay = e.delayMinutes ?? 0;
        return {
          trainNumber: e.trainNumber,
          trainName: e.trainName ?? `Train ${e.trainNumber}`,
          category: 'Express',
          originCode: '—',
          originName: '—',
          destinationCode: '—',
          destinationName: '—',
          scheduledArrival: e.scheduledArrival ?? '--:--',
          expectedArrival: e.expectedArrival ?? e.scheduledArrival ?? '--:--',
          scheduledDeparture: e.scheduledDeparture ?? '--:--',
          expectedDeparture: e.expectedDeparture ?? e.scheduledDeparture ?? '--:--',
          delayMinutes: delay,
          platformPlaceholder: e.platform ? `PF ${e.platform}` : '—',
          statusCode: delay > 0 ? 'DELAYED' : 'ON_TIME',
          direction: 'THROUGH',
          dataSource: 'LIVE_API',
        };
      }),
      lastUpdated: resp.meta?.lastUpdatedAt ?? new Date().toISOString(),
      dataSource: 'LIVE_API',
    };
  },
};
