import { mockRailwayProvider } from './railway-provider.mock';
import { DEMO_SAMPLE_PNRS } from '@/src/data/demo/pnr';
import type { PNRStatus } from '@/src/types/railway';

export const pnrService = {
  samplePnrs: DEMO_SAMPLE_PNRS,
  isValidFormat(pnr: string): boolean {
    return /^\d{10}$/.test(pnr.trim());
  },
  lookup: (pnr: string): Promise<PNRStatus> => mockRailwayProvider.getPNRStatus(pnr),
};
