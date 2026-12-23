export type Language = 'en' | 'bn' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type CameraMode = 'isometric' | 'top';
export type MapDisplayMode = 'map' | '3d';

export type TrainCategory =
  | 'Vande Bharat'
  | 'Rajdhani'
  | 'Shatabdi'
  | 'Duronto'
  | 'Superfast'
  | 'Express'
  | 'Passenger';

export type TrainModelType = 'vande-bharat' | 'express';

export type PositionConfidence = 'LIVE_REPORTED' | 'ESTIMATED' | 'SIMULATED';

export type RunningStatusCode =
  | 'ON_TIME'
  | 'DELAYED'
  | 'ESTIMATED'
  | 'DATA_UNAVAILABLE'
  | 'DEMO_DATA';

export type DataSourceMode = 'DEMO' | 'MOCK' | 'LIVE_API';

export interface Coordinates {
  lng: number;
  lat: number;
}

export interface Station {
  code: string;
  name: string;
  city: string;
  state: string;
  zone: string;
  coordinates: Coordinates;
  platformsCount: number;
  isMajorJunction: boolean;
}

export interface TrainRouteStop {
  stopNumber: number;
  stationCode: string;
  stationName: string;
  coordinates: Coordinates;
  scheduledArrival: string;
  scheduledDeparture: string;
  haltMinutes: number;
  distanceKm: number;
  day: number;
  platformPlaceholder: string;
}

export interface TrainSummary {
  number: string;
  name: string;
  category: TrainCategory;
  trainType: string;
  modelType: TrainModelType;
  sourceCode: string;
  sourceName: string;
  destinationCode: string;
  destinationName: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  distanceKm: number;
  totalStops: number;
  runningDays: string[];
  isFeatured: boolean;
  dataSource: DataSourceMode;
}

export interface TrainDetails extends TrainSummary {
  zone: string;
  averageSpeedKmh: number;
  maxSpeedKmh: number;
  coachComposition: string[];
  route: TrainRouteStop[];
  pantryAvailable: boolean;
  cateringNote: string;
}

export interface LiveTrainStatus {
  trainNumber: string;
  trainName: string;
  category: TrainCategory;
  modelType: TrainModelType;
  sourceCode: string;
  sourceName: string;
  destinationCode: string;
  destinationName: string;
  currentStationCode: string;
  currentStationName: string;
  previousStationCode: string;
  previousStationName: string;
  nextStationCode: string;
  nextStationName: string;
  delayMinutes: number;
  statusCode: RunningStatusCode;
  positionConfidence: PositionConfidence;
  scheduledArrivalNext: string;
  estimatedArrivalNext: string;
  distanceTravelledKm: number;
  remainingDistanceKm: number;
  totalDistanceKm: number;
  progressPercent: number;
  currentCoordinates: Coordinates;
  currentSpeedKmh: number;
  bearingDegrees: number;
  lastUpdated: string;
  dataSource: DataSourceMode;
  route: TrainRouteStop[];
}

export interface StationBoardEntry {
  trainNumber: string;
  trainName: string;
  category: TrainCategory;
  originCode: string;
  originName: string;
  destinationCode: string;
  destinationName: string;
  scheduledArrival: string;
  expectedArrival: string;
  scheduledDeparture: string;
  expectedDeparture: string;
  delayMinutes: number;
  platformPlaceholder: string;
  statusCode: RunningStatusCode;
  direction: 'ARRIVING' | 'DEPARTING' | 'THROUGH';
  dataSource: DataSourceMode;
}

export interface StationBoardResponse {
  station: Station;
  entries: StationBoardEntry[];
  lastUpdated: string;
  dataSource: DataSourceMode;
}

export interface PNRPassenger {
  index: number;
  bookingStatus: string;
  currentStatus: string;
  coachPlaceholder: string;
  berthPlaceholder: string;
}

export interface PNRStatus {
  pnr: string;
  trainNumber: string;
  trainName: string;
  journeyDate: string;
  boardingStationCode: string;
  boardingStationName: string;
  destinationCode: string;
  destinationName: string;
  travelClass: string;
  chartStatus: string;
  passengers: PNRPassenger[];
  disclaimer: string;
  dataSource: DataSourceMode;
  positionConfidence: PositionConfidence;
}

export interface BetweenStationsResult {
  train: TrainSummary;
  fromStop: TrainRouteStop;
  toStop: TrainRouteStop;
  segmentDuration: string;
  segmentDistanceKm: number;
  dataSource: DataSourceMode;
}

export interface UserPreferences {
  language: Language;
  theme: ThemeMode;
  defaultCameraMode: CameraMode;
  defaultMapView: MapDisplayMode;
  animationsEnabled: boolean;
}

export interface AppNotification {
  id: string;
  titleKey: string;
  message: string;
  timestamp: string;
  read: boolean;
  trainNumber?: string;
}

export interface ApiPlaceholderResponse {
  endpoint: string;
  status: 501;
  message: string;
  todo: string;
}
