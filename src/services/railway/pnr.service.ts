import { fetchBackendApi } from './api-client';
import { mockRailwayProvider } from './railway-provider.mock';
import { DEMO_SAMPLE_PNRS } from '@/src/data/demo/pnr';
import type { PNRStatus } from '@/src/types/railway';

interface ApiPNRPayload {
  pnrMasked: string;
  trainNumber: string | null;
  trainName: string | null;
  journeyDate: string | null;
  fromCode: string | null;
  toCode: string | null;
  travelClass: string | null;
  chartStatus: string | null;
  passengers: Array<{
    index: number;
    bookingStatus: string | null;
    currentStatus: string | null;
    coach: string | null;
    berth: string | null;
  }>;
}

export const pnrService = {
  samplePnrs: DEMO_SAMPLE_PNRS,
  isValidFormat(pnr: string): boolean {
    return /^\d{10}$/.test(pnr.trim());
  },
  lookup: async (pnr: string): Promise<PNRStatus> => {
    const clean = pnr.trim();
    // Skip live API call for well-known demo sample PNRs to preserve free quota
    const isDemoSample = DEMO_SAMPLE_PNRS.includes(clean);
    if (!isDemoSample && /^\d{10}$/.test(clean)) {
      const resp = await fetchBackendApi<ApiPNRPayload>('/api/trains/pnr', {
        method: 'POST',
        body: { pnr: clean },
      });
      if (resp?.success && resp.data) {
        const d = resp.data;
        return {
          pnr: d.pnrMasked,
          trainNumber: d.trainNumber ?? '—',
          trainName: d.trainName ?? '—',
          journeyDate: d.journeyDate ?? '—',
          boardingStationCode: d.fromCode ?? '—',
          boardingStationName: d.fromCode ?? '—',
          destinationCode: d.toCode ?? '—',
          destinationName: d.toCode ?? '—',
          travelClass: d.travelClass ?? '—',
          chartStatus: d.chartStatus ?? '—',
          passengers: d.passengers.map((p) => ({
            index: p.index,
            bookingStatus: p.bookingStatus ?? '—',
            currentStatus: p.currentStatus ?? '—',
            coachPlaceholder: p.coach ?? '—',
            berthPlaceholder: p.berth ?? '—',
          })),
          disclaimer: 'Fetched from live railway provider. PNR numbers are masked and never logged or stored.',
          dataSource: 'LIVE_API',
          positionConfidence: 'LIVE_REPORTED',
        };
      }
    }
    return mockRailwayProvider.getPNRStatus(clean);
  },
};
