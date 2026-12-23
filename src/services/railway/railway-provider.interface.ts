import type {
  BetweenStationsResult,
  LiveTrainStatus,
  PNRStatus,
  Station,
  StationBoardResponse,
  TrainCategory,
  TrainDetails,
  TrainRouteStop,
  TrainSummary,
} from '@/src/types/railway';

export interface RailwayProviderInterface {
  readonly providerName: string;
  readonly isMock: boolean;

  searchTrains(query: string, category?: TrainCategory | 'All'): Promise<TrainSummary[]>;
  getFeaturedTrains(): Promise<TrainSummary[]>;
  getTrainDetails(trainNumber: string): Promise<TrainDetails | null>;
  getTrainRoute(trainNumber: string): Promise<TrainRouteStop[]>;
  getLiveTrainStatus(trainNumber: string): Promise<LiveTrainStatus | null>;
  getAllLiveStatuses(): Promise<LiveTrainStatus[]>;
  searchStations(query: string): Promise<Station[]>;
  getStationBoard(stationCode: string): Promise<StationBoardResponse | null>;
  getTrainsBetweenStations(
    fromCode: string,
    toCode: string,
    journeyDate?: string
  ): Promise<BetweenStationsResult[]>;
  getPNRStatus(pnr: string): Promise<PNRStatus>;
}
