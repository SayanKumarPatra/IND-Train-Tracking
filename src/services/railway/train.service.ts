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

export const trainService = {
  isDemoMode: () => activeProvider.isMock,
  search: (query: string, category?: TrainCategory | 'All'): Promise<TrainSummary[]> =>
    activeProvider.searchTrains(query, category),
  getFeatured: (): Promise<TrainSummary[]> => activeProvider.getFeaturedTrains(),
  getDetails: (trainNumber: string): Promise<TrainDetails | null> =>
    activeProvider.getTrainDetails(trainNumber),
  getLiveStatus: (trainNumber: string): Promise<LiveTrainStatus | null> =>
    activeProvider.getLiveTrainStatus(trainNumber),
  getAllLiveStatuses: (): Promise<LiveTrainStatus[]> =>
    activeProvider.getAllLiveStatuses(),
  getBetweenStations: (
    fromCode: string,
    toCode: string,
    journeyDate?: string
  ): Promise<BetweenStationsResult[]> =>
    activeProvider.getTrainsBetweenStations(fromCode, toCode, journeyDate),
};
