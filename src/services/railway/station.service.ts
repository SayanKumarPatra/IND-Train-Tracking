import { fetchBackendApi } from './api-client';
import { mockRailwayProvider } from './railway-provider.mock';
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
  search: (query: string): Promise<Station[]> => mockRailwayProvider.searchStations(query),
  getBoard: async (stationCode: string): Promise<StationBoardResponse | null> => {
    const clean = stationCode.trim().toUpperCase();
    const fallback = await mockRailwayProvider.getStationBoard(clean);

    if (/^[A-Z0-9]{1,6}$/.test(clean) && fallback) {
      const resp = await fetchBackendApi<ApiStationBoardPayload>(
        `/api/stations/${encodeURIComponent(clean)}/board`,
        { cacheTtlMs: 90_000 }
      );
      if (resp?.success && resp.data && resp.data.entries.length > 0) {
        return {
          station: {
            ...fallback.station,
            name: resp.data.stationName ?? fallback.station.name,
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
      }
    }
    return fallback;
  },
};
