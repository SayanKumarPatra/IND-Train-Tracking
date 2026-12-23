import { mockRailwayProvider } from './railway-provider.mock';
import type { Station, StationBoardResponse } from '@/src/types/railway';

export const stationService = {
  search: (query: string): Promise<Station[]> => mockRailwayProvider.searchStations(query),
  getBoard: (stationCode: string): Promise<StationBoardResponse | null> =>
    mockRailwayProvider.getStationBoard(stationCode),
};
