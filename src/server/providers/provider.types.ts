import type {
  DataStatus,
  EndpointCapability,
  NormalizedBetweenStationsItem,
  NormalizedDelayReportData,
  NormalizedFareData,
  NormalizedLiveTrainData,
  NormalizedPNRData,
  NormalizedSeatAvailabilityData,
  NormalizedStationBoardData,
  NormalizedTrainScheduleData,
  ProviderId,
} from '../types/api.types.ts';

export interface AdapterResult<T> {
  source: Exclude<ProviderId, 'none'>;
  status: DataStatus;
  lastUpdatedAt: string | null;
  stale?: boolean;
  verificationState: EndpointCapability['verificationState'];
  planNote?: string;
  data: T;
}

export interface RailwayProviderAdapter {
  readonly id: Exclude<ProviderId, 'none'>;
  readonly capabilities: readonly EndpointCapability[];
  isConfigured(): boolean;

  getLiveTrainStatus(trainNumber: string, date?: string): Promise<AdapterResult<NormalizedLiveTrainData>>;
  getTrainSchedule(trainNumber: string, haltsOnly?: boolean): Promise<AdapterResult<NormalizedTrainScheduleData>>;
  getTrainsBetweenStations(
    fromCode: string,
    toCode: string,
    date?: string
  ): Promise<AdapterResult<NormalizedBetweenStationsItem[]>>;
  getDelayReport(trainNumber: string): Promise<AdapterResult<NormalizedDelayReportData>>;
  getPNRStatus(pnr: string): Promise<AdapterResult<NormalizedPNRData>>;
  getStationBoard(stationCode: string, windowHours?: number): Promise<AdapterResult<NormalizedStationBoardData>>;
  getSeatAvailability(params: {
    trainNumber: string;
    fromCode: string;
    toCode: string;
    date: string;
    travelClass: string;
    quota: string;
  }): Promise<AdapterResult<NormalizedSeatAvailabilityData>>;
  getFareInfo(params: {
    trainNumber: string;
    fromCode: string;
    toCode: string;
    quota: string;
  }): Promise<AdapterResult<NormalizedFareData>>;
}
