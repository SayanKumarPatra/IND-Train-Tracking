import { mockRailwayProvider } from './railway-provider.mock';
import type { TrainRouteStop } from '@/src/types/railway';

export const scheduleService = {
  getRoute: (trainNumber: string): Promise<TrainRouteStop[]> =>
    mockRailwayProvider.getTrainRoute(trainNumber),
};
