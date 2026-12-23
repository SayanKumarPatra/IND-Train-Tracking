import type { PNRStatus } from '@/src/types/railway';

export const DEMO_SAMPLE_PNRS = ['2415678901', '6123456789', '8901234567'];

const DEMO_PNR_MAP: Record<string, PNRStatus> = {
  '2415678901': {
    pnr: '2415678901',
    trainNumber: '22436',
    trainName: 'New Delhi – Varanasi Vande Bharat Express',
    journeyDate: '2026-12-28',
    boardingStationCode: 'NDLS',
    boardingStationName: 'New Delhi',
    destinationCode: 'BSB',
    destinationName: 'Varanasi Junction',
    travelClass: 'CC (AC Chair Car)',
    chartStatus: 'Chart Not Prepared (Simulated)',
    passengers: [
      {
        index: 1,
        bookingStatus: 'CNF / C4 / 21 (Window — Demo)',
        currentStatus: 'CNF (Simulated)',
        coachPlaceholder: 'C4',
        berthPlaceholder: 'Seat 21 (Window)',
      },
      {
        index: 2,
        bookingStatus: 'CNF / C4 / 22 (Middle — Demo)',
        currentStatus: 'CNF (Simulated)',
        coachPlaceholder: 'C4',
        berthPlaceholder: 'Seat 22 (Middle)',
      },
    ],
    disclaimer:
      'Simulated sample output for frontend preview only. No real passenger record or reservation system is queried.',
    dataSource: 'DEMO',
    positionConfidence: 'SIMULATED',
  },
  '6123456789': {
    pnr: '6123456789',
    trainNumber: '12301',
    trainName: 'Howrah – New Delhi Rajdhani Express',
    journeyDate: '2026-12-30',
    boardingStationCode: 'HWH',
    boardingStationName: 'Howrah Junction',
    destinationCode: 'NDLS',
    destinationName: 'New Delhi',
    travelClass: '2A (AC 2 Tier)',
    chartStatus: 'Chart Prepared (Simulated)',
    passengers: [
      {
        index: 1,
        bookingStatus: 'WL / 14 (Demo)',
        currentStatus: 'RAC / 6 (Simulated)',
        coachPlaceholder: 'A2 (TBD)',
        berthPlaceholder: 'Side Lower (TBD)',
      },
    ],
    disclaimer:
      'Simulated sample output for frontend preview only. No real passenger record or reservation system is queried.',
    dataSource: 'DEMO',
    positionConfidence: 'SIMULATED',
  },
  '8901234567': {
    pnr: '8901234567',
    trainNumber: '22301',
    trainName: 'Howrah – New Jalpaiguri Vande Bharat Express',
    journeyDate: '2027-01-02',
    boardingStationCode: 'HWH',
    boardingStationName: 'Howrah Junction',
    destinationCode: 'NJP',
    destinationName: 'New Jalpaiguri',
    travelClass: 'EC (Executive Chair Car)',
    chartStatus: 'Chart Not Prepared (Simulated)',
    passengers: [
      {
        index: 1,
        bookingStatus: 'CNF / E1 / 08 (Demo)',
        currentStatus: 'CNF (Simulated)',
        coachPlaceholder: 'E1',
        berthPlaceholder: 'Seat 08 (Aisle)',
      },
    ],
    disclaimer:
      'Simulated sample output for frontend preview only. No real passenger record or reservation system is queried.',
    dataSource: 'DEMO',
    positionConfidence: 'SIMULATED',
  },
};

export function getDemoPNRStatus(pnr: string): PNRStatus {
  const existing = DEMO_PNR_MAP[pnr];
  if (existing) return existing;

  return {
    pnr,
    trainNumber: '12951',
    trainName: 'Mumbai Tejas Rajdhani Express',
    journeyDate: '2027-01-05',
    boardingStationCode: 'MMCT',
    boardingStationName: 'Mumbai Central',
    destinationCode: 'NDLS',
    destinationName: 'New Delhi',
    travelClass: '3A (AC 3 Tier)',
    chartStatus: 'Sample Output Only (Not Live)',
    passengers: [
      {
        index: 1,
        bookingStatus: 'Demo Placeholder — WL / 08',
        currentStatus: 'Demo Placeholder — CNF',
        coachPlaceholder: 'B3 (TBD)',
        berthPlaceholder: 'Lower Berth (TBD)',
      },
    ],
    disclaimer:
      'This is a simulated demo response because no live railway API is connected in this phase.',
    dataSource: 'DEMO',
    positionConfidence: 'SIMULATED',
  };
}
