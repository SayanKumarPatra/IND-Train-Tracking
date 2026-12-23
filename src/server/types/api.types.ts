export type DataStatus =
  | 'LIVE_REPORTED'
  | 'SCHEDULED'
  | 'ESTIMATED'
  | 'CACHED'
  | 'UNAVAILABLE'
  | 'SIMULATED';

export type ProviderId = 'railradar' | 'qrail' | 'none';

export type EndpointVerificationState =
  | 'VERIFIED_LIVE'
  | 'DOC_VERIFIED_PLAN_UNVERIFIED'
  | 'UNVERIFIED_ENDPOINT'
  | 'UNVERIFIED_SCHEMA'
  | 'PLAN_RESTRICTED_PAID';

export type ApiErrorCode =
  | 'INVALID_TRAIN_NUMBER'
  | 'INVALID_STATION_CODE'
  | 'INVALID_PNR'
  | 'INVALID_QUERY'
  | 'METHOD_NOT_ALLOWED'
  | 'CREDENTIALS_MISSING'
  | 'LIVE_CALLS_DISABLED'
  | 'UNVERIFIED_ENDPOINT'
  | 'PLAN_RESTRICTED'
  | 'AUTH_REQUIRED'
  | 'AUTH_INVALID'
  | 'FORBIDDEN'
  | 'RATE_LIMITED'
  | 'PROVIDER_TIMEOUT'
  | 'PROVIDER_ERROR'
  | 'EMPTY_RESPONSE'
  | 'STALE_DATA'
  | 'NETWORK_ERROR'
  | 'INTERNAL_ERROR';

export interface ApiMeta {
  source: ProviderId;
  status: DataStatus;
  lastUpdatedAt: string | null;
  cached: boolean;
  stale?: boolean;
  verificationState?: EndpointVerificationState;
  planNote?: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: ApiMeta;
}

export interface ApiErrorPayload {
  code: ApiErrorCode;
  message: string;
  retryAfterSeconds?: number;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorPayload;
  meta: ApiMeta;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface EndpointCapability {
  service:
    | 'live_status'
    | 'schedule'
    | 'between_stations'
    | 'delay_report'
    | 'pnr_status'
    | 'station_board'
    | 'seat_availability'
    | 'fare_info';
  provider: Exclude<ProviderId, 'none'>;
  method: 'GET' | 'POST';
  path: string;
  verificationState: EndpointVerificationState;
  requiresPaidPlan: boolean;
  planLabel: string;
  notes: string;
}

export interface NormalizedLiveTrainData {
  trainNumber: string;
  trainName: string | null;
  currentStationCode: string | null;
  currentStationName: string | null;
  nextStationCode: string | null;
  nextStationName: string | null;
  delayMinutes: number | null;
  latitude: number | null;
  longitude: number | null;
  speedKmh: number | null;
  reportedAt: string | null;
  journeyDate: string | null;
  rawStatusText: string | null;
}

export interface NormalizedScheduleStop {
  stopNumber: number | null;
  stationCode: string;
  stationName: string | null;
  arrivalTime: string | null;
  departureTime: string | null;
  haltMinutes: number | null;
  distanceKm: number | null;
  day: number | null;
  platform: string | null;
  isHalt?: boolean | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface NormalizedTrainScheduleData {
  trainNumber: string;
  trainName: string | null;
  sourceCode: string | null;
  destinationCode: string | null;
  runningDays: string[];
  coachPosition?: string[];
  stops: NormalizedScheduleStop[];
}

export interface NormalizedBetweenStationsItem {
  trainNumber: string;
  trainName: string | null;
  fromCode: string;
  toCode: string;
  departureTime: string | null;
  arrivalTime: string | null;
  duration: string | null;
  distanceKm: number | null;
  runningDays: string[];
}

export interface NormalizedDelayReportData {
  trainNumber: string;
  trainName: string | null;
  averageDelayMinutes: number | null;
  maxDelayMinutes: number | null;
  onTimePercentage: number | null;
  summary: string | null;
  stops: Array<{
    stationCode: string;
    stationName: string | null;
    averageDelayMinutes: number | null;
  }>;
}

export interface NormalizedPNRData {
  /** Masked PNR only — never return/store full raw PNR unnecessarily in logs */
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

export interface NormalizedStationBoardData {
  stationCode: string;
  stationName: string | null;
  windowHours: number | null;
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

export interface NormalizedSeatAvailabilityData {
  trainNumber: string;
  fromCode: string;
  toCode: string;
  journeyDate: string;
  travelClass: string;
  quota: string;
  entries: Array<{
    date: string;
    status: string;
    probability: number | null;
  }>;
}

export interface NormalizedFareData {
  trainNumber: string;
  fromCode: string;
  toCode: string;
  quota: string;
  fares: Array<{
    travelClass: string;
    baseFare: number | null;
    totalFare: number | null;
    currency: 'INR';
  }>;
}
