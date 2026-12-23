import { fetchBackendApi } from './api-client';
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
  samplePnrs: [] as string[],
  isValidFormat(pnr: string): boolean {
    return /^\d{10}$/.test(pnr.trim());
  },
  lookup: async (pnr: string): Promise<PNRStatus | null> => {
    const clean = pnr.trim();
    if (!/^\d{10}$/.test(clean)) return null;

    const resp = await fetchBackendApi<ApiPNRPayload>('/api/trains/pnr', {
      method: 'POST',
      body: { pnr: clean },
    });
    if (!resp?.success || !resp.data) {
      return null;
    }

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
      disclaimer:
        'Live provider response. Full PNR numbers are masked and never logged or stored.',
      dataSource: 'LIVE_API',
      positionConfidence: 'LIVE_REPORTED',
    };
  },
};
