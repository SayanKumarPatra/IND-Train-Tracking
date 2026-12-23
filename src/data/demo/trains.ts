import { STATION_BY_CODE } from './stations';
import type {
  LiveTrainStatus,
  StationBoardEntry,
  TrainDetails,
  TrainRouteStop,
} from '@/src/types/railway';

function makeStop(
  stopNumber: number,
  stationCode: string,
  scheduledArrival: string,
  scheduledDeparture: string,
  haltMinutes: number,
  distanceKm: number,
  day: number,
  platformPlaceholder: string
): TrainRouteStop {
  const station = STATION_BY_CODE.get(stationCode);
  return {
    stopNumber,
    stationCode,
    stationName: station?.name ?? stationCode,
    coordinates: station?.coordinates ?? { lng: 78.9629, lat: 22.5937 },
    scheduledArrival,
    scheduledDeparture,
    haltMinutes,
    distanceKm,
    day,
    platformPlaceholder,
  };
}

export const DEMO_TRAINS: TrainDetails[] = [
  {
    number: '22436',
    name: 'New Delhi – Varanasi Vande Bharat Express',
    category: 'Vande Bharat',
    trainType: 'Semi-High-Speed Chair Car',
    modelType: 'vande-bharat',
    sourceCode: 'NDLS',
    sourceName: 'New Delhi',
    destinationCode: 'BSB',
    destinationName: 'Varanasi Junction',
    departureTime: '06:00',
    arrivalTime: '14:00',
    duration: '8h 00m',
    distanceKm: 759,
    totalStops: 4,
    runningDays: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat', 'Sun'],
    isFeatured: true,
    zone: 'NR',
    averageSpeedKmh: 95,
    maxSpeedKmh: 130,
    coachComposition: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'E1', 'E2', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C13', 'C14'],
    pantryAvailable: true,
    cateringNote: 'Onboard catering included (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'NDLS', 'Source', '06:00', 0, 0, 1, 'PF 16 (TBD)'),
      makeStop(2, 'CNB', '10:08', '10:10', 2, 441, 1, 'PF 1 (TBD)'),
      makeStop(3, 'PRYJ', '12:08', '12:10', 2, 635, 1, 'PF 6 (TBD)'),
      makeStop(4, 'BSB', '14:00', 'Destination', 0, 759, 1, 'PF 1 (TBD)'),
    ],
  },
  {
    number: '22301',
    name: 'Howrah – New Jalpaiguri Vande Bharat Express',
    category: 'Vande Bharat',
    trainType: 'Semi-High-Speed Chair Car',
    modelType: 'vande-bharat',
    sourceCode: 'HWH',
    sourceName: 'Howrah Junction',
    destinationCode: 'NJP',
    destinationName: 'New Jalpaiguri',
    departureTime: '05:55',
    arrivalTime: '13:25',
    duration: '7h 30m',
    distanceKm: 561,
    totalStops: 4,
    runningDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat', 'Sun'],
    isFeatured: true,
    zone: 'ER',
    averageSpeedKmh: 75,
    maxSpeedKmh: 130,
    coachComposition: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'E1', 'E2', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C13', 'C14'],
    pantryAvailable: true,
    cateringNote: 'Onboard catering available (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'HWH', 'Source', '05:55', 0, 0, 1, 'PF 6 (TBD)'),
      makeStop(2, 'BHP', '07:43', '07:45', 2, 146, 1, 'PF 2 (TBD)'),
      makeStop(3, 'MLDT', '10:32', '10:35', 3, 330, 1, 'PF 1 (TBD)'),
      makeStop(4, 'NJP', '13:25', 'Destination', 0, 561, 1, 'PF 1 (TBD)'),
    ],
  },
  {
    number: '20901',
    name: 'Mumbai Central – Gandhinagar Vande Bharat Express',
    category: 'Vande Bharat',
    trainType: 'Semi-High-Speed Chair Car',
    modelType: 'vande-bharat',
    sourceCode: 'MMCT',
    sourceName: 'Mumbai Central',
    destinationCode: 'ADI',
    destinationName: 'Ahmedabad Junction',
    departureTime: '06:00',
    arrivalTime: '11:25',
    duration: '5h 25m',
    distanceKm: 493,
    totalStops: 4,
    runningDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat', 'Sun'],
    isFeatured: true,
    zone: 'WR',
    averageSpeedKmh: 91,
    maxSpeedKmh: 130,
    coachComposition: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'E1', 'E2', 'C7', 'C8', 'C9', 'C10'],
    pantryAvailable: true,
    cateringNote: 'Breakfast and refreshments (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'MMCT', 'Source', '06:00', 0, 0, 1, 'PF 2 (TBD)'),
      makeStop(2, 'ST', '08:27', '08:30', 3, 263, 1, 'PF 1 (TBD)'),
      makeStop(3, 'BRC', '09:47', '09:50', 3, 392, 1, 'PF 1 (TBD)'),
      makeStop(4, 'ADI', '11:25', 'Destination', 0, 493, 1, 'PF 1 (TBD)'),
    ],
  },
  {
    number: '20607',
    name: 'Chennai Central – Mysuru Vande Bharat Express',
    category: 'Vande Bharat',
    trainType: 'Semi-High-Speed Chair Car',
    modelType: 'vande-bharat',
    sourceCode: 'MAS',
    sourceName: 'MGR Chennai Central',
    destinationCode: 'SBC',
    destinationName: 'KSR Bengaluru City',
    departureTime: '05:50',
    arrivalTime: '10:20',
    duration: '4h 30m',
    distanceKm: 362,
    totalStops: 2,
    runningDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat', 'Sun'],
    isFeatured: false,
    zone: 'SR',
    averageSpeedKmh: 80,
    maxSpeedKmh: 130,
    coachComposition: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'E1', 'E2', 'C7', 'C8'],
    pantryAvailable: true,
    cateringNote: 'South Indian catering option (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'MAS', 'Source', '05:50', 0, 0, 1, 'PF 3 (TBD)'),
      makeStop(2, 'SBC', '10:20', 'Destination', 0, 362, 1, 'PF 7 (TBD)'),
    ],
  },
  {
    number: '12301',
    name: 'Howrah – New Delhi Rajdhani Express',
    category: 'Rajdhani',
    trainType: 'AC Superfast Express',
    modelType: 'express',
    sourceCode: 'HWH',
    sourceName: 'Howrah Junction',
    destinationCode: 'NDLS',
    destinationName: 'New Delhi',
    departureTime: '16:50',
    arrivalTime: '10:05',
    duration: '17h 15m',
    distanceKm: 1451,
    totalStops: 7,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    isFeatured: true,
    zone: 'ER',
    averageSpeedKmh: 84,
    maxSpeedKmh: 130,
    coachComposition: ['LSLRD', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'PC', 'A1', 'A2', 'A3', 'A4', 'H1', 'EOG'],
    pantryAvailable: true,
    cateringNote: 'Meals included in Rajdhani fare (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'HWH', 'Source', '16:50', 0, 0, 1, 'PF 9 (TBD)'),
      makeStop(2, 'ASN', '18:54', '18:56', 2, 200, 1, 'PF 5 (TBD)'),
      makeStop(3, 'DHN', '19:50', '19:55', 5, 259, 1, 'PF 3 (TBD)'),
      makeStop(4, 'GAYA', '22:32', '22:35', 3, 458, 1, 'PF 1 (TBD)'),
      makeStop(5, 'DDU', '00:55', '01:05', 10, 661, 2, 'PF 2 (TBD)'),
      makeStop(6, 'PRYJ', '02:43', '02:45', 2, 814, 2, 'PF 1 (TBD)'),
      makeStop(7, 'CNB', '04:50', '04:55', 5, 1011, 2, 'PF 2 (TBD)'),
      makeStop(8, 'NDLS', '10:05', 'Destination', 0, 1451, 2, 'PF 3 (TBD)'),
    ],
  },
  {
    number: '12951',
    name: 'Mumbai Tejas Rajdhani Express',
    category: 'Rajdhani',
    trainType: 'AC Superfast Express',
    modelType: 'express',
    sourceCode: 'MMCT',
    sourceName: 'Mumbai Central',
    destinationCode: 'NDLS',
    destinationName: 'New Delhi',
    departureTime: '17:00',
    arrivalTime: '08:32',
    duration: '15h 32m',
    distanceKm: 1384,
    totalStops: 5,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    isFeatured: true,
    zone: 'WR',
    averageSpeedKmh: 89,
    maxSpeedKmh: 130,
    coachComposition: ['EOG', 'H1', 'A1', 'A2', 'A3', 'A4', 'PC', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'EOG'],
    pantryAvailable: true,
    cateringNote: 'Onboard dining service (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'MMCT', 'Source', '17:00', 0, 0, 1, 'PF 1 (TBD)'),
      makeStop(2, 'ST', '19:43', '19:48', 5, 263, 1, 'PF 2 (TBD)'),
      makeStop(3, 'BRC', '21:06', '21:16', 10, 392, 1, 'PF 1 (TBD)'),
      makeStop(4, 'KOTA', '03:15', '03:25', 10, 920, 2, 'PF 1 (TBD)'),
      makeStop(5, 'NDLS', '08:32', 'Destination', 0, 1384, 2, 'PF 2 (TBD)'),
    ],
  },
  {
    number: '12841',
    name: 'Coromandel Superfast Express',
    category: 'Superfast',
    trainType: 'Mail / Superfast Express',
    modelType: 'express',
    sourceCode: 'HWH',
    sourceName: 'Howrah Junction',
    destinationCode: 'MAS',
    destinationName: 'MGR Chennai Central',
    departureTime: '15:20',
    arrivalTime: '16:50',
    duration: '25h 30m',
    distanceKm: 1659,
    totalStops: 5,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    isFeatured: true,
    zone: 'SER',
    averageSpeedKmh: 65,
    maxSpeedKmh: 110,
    coachComposition: ['SLR', 'GEN', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'PC', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'GEN', 'SLR'],
    pantryAvailable: true,
    cateringNote: 'Pantry car attached (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'HWH', 'Source', '15:20', 0, 0, 1, 'PF 21 (TBD)'),
      makeStop(2, 'KGP', '17:00', '17:05', 5, 116, 1, 'PF 5 (TBD)'),
      makeStop(3, 'BBS', '21:15', '21:20', 5, 439, 1, 'PF 2 (TBD)'),
      makeStop(4, 'VSKP', '03:50', '04:10', 20, 882, 2, 'PF 1 (TBD)'),
      makeStop(5, 'BZA', '09:40', '09:50', 10, 1230, 2, 'PF 6 (TBD)'),
      makeStop(6, 'MAS', '16:50', 'Destination', 0, 1659, 2, 'PF 4 (TBD)'),
    ],
  },
  {
    number: '12627',
    name: 'Karnataka Express',
    category: 'Express',
    trainType: 'Long-Distance Superfast Express',
    modelType: 'express',
    sourceCode: 'SBC',
    sourceName: 'KSR Bengaluru City',
    destinationCode: 'NDLS',
    destinationName: 'New Delhi',
    departureTime: '19:20',
    arrivalTime: '09:00',
    duration: '37h 40m',
    distanceKm: 2409,
    totalStops: 6,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    isFeatured: false,
    zone: 'SWR',
    averageSpeedKmh: 64,
    maxSpeedKmh: 110,
    coachComposition: ['SLR', 'GEN', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'PC', 'B1', 'B2', 'B3', 'A1', 'A2', 'H1', 'SLR'],
    pantryAvailable: true,
    cateringNote: 'Pantry car service available (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'SBC', 'Source', '19:20', 0, 0, 1, 'PF 1 (TBD)'),
      makeStop(2, 'SC', '06:30', '06:45', 15, 650, 2, 'PF 4 (TBD)'),
      makeStop(3, 'NGP', '15:10', '15:20', 10, 1235, 2, 'PF 1 (TBD)'),
      makeStop(4, 'BPL', '21:15', '21:25', 10, 1625, 2, 'PF 2 (TBD)'),
      makeStop(5, 'VGLJ', '01:55', '02:05', 10, 1915, 3, 'PF 3 (TBD)'),
      makeStop(6, 'AGC', '05:40', '05:45', 5, 2214, 3, 'PF 2 (TBD)'),
      makeStop(7, 'NDLS', '09:00', 'Destination', 0, 2409, 3, 'PF 4 (TBD)'),
    ],
  },
  {
    number: '12261',
    name: 'Mumbai CSMT – Howrah Duronto Express',
    category: 'Duronto',
    trainType: 'Non-Stop Point-to-Point Express',
    modelType: 'express',
    sourceCode: 'CSMT',
    sourceName: 'Chhatrapati Shivaji Maharaj Terminus',
    destinationCode: 'HWH',
    destinationName: 'Howrah Junction',
    departureTime: '17:15',
    arrivalTime: '20:15',
    duration: '27h 00m',
    distanceKm: 1968,
    totalStops: 5,
    runningDays: ['Tue', 'Wed', 'Fri', 'Sun'],
    isFeatured: false,
    zone: 'CR',
    averageSpeedKmh: 73,
    maxSpeedKmh: 130,
    coachComposition: ['EOG', 'H1', 'A1', 'A2', 'B1', 'B2', 'B3', 'B4', 'PC', 'S1', 'S2', 'S3', 'S4', 'S5', 'EOG'],
    pantryAvailable: true,
    cateringNote: 'Onboard meals included (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'CSMT', 'Source', '17:15', 0, 0, 1, 'PF 18 (TBD)'),
      makeStop(2, 'NGP', '04:05', '04:15', 10, 837, 2, 'PF 3 (TBD)'),
      makeStop(3, 'TATA', '16:25', '16:35', 10, 1718, 2, 'PF 4 (TBD)'),
      makeStop(4, 'KGP', '18:20', '18:25', 5, 1852, 2, 'PF 2 (TBD)'),
      makeStop(5, 'HWH', '20:15', 'Destination', 0, 1968, 2, 'PF 22 (TBD)'),
    ],
  },
  {
    number: '12002',
    name: 'New Delhi – Rani Kamalapati Shatabdi Express',
    category: 'Shatabdi',
    trainType: 'Daytime Chair Car Express',
    modelType: 'express',
    sourceCode: 'NDLS',
    sourceName: 'New Delhi',
    destinationCode: 'BPL',
    destinationName: 'Bhopal Junction',
    departureTime: '06:00',
    arrivalTime: '14:25',
    duration: '8h 25m',
    distanceKm: 701,
    totalStops: 5,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    isFeatured: false,
    zone: 'NR',
    averageSpeedKmh: 83,
    maxSpeedKmh: 150,
    coachComposition: ['EOG', 'E1', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'EOG'],
    pantryAvailable: true,
    cateringNote: 'Onboard catering service (demo placeholder)',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'NDLS', 'Source', '06:00', 0, 0, 1, 'PF 1 (TBD)'),
      makeStop(2, 'AGC', '07:50', '07:55', 5, 195, 1, 'PF 1 (TBD)'),
      makeStop(3, 'GWL', '09:15', '09:20', 5, 313, 1, 'PF 1 (TBD)'),
      makeStop(4, 'VGLJ', '10:40', '10:48', 8, 411, 1, 'PF 2 (TBD)'),
      makeStop(5, 'BPL', '14:25', 'Destination', 0, 701, 1, 'PF 1 (TBD)'),
    ],
  },
  {
    number: '53041',
    name: 'Howrah – Jaynagar Passenger',
    category: 'Passenger',
    trainType: 'Regional Passenger Service',
    modelType: 'express',
    sourceCode: 'HWH',
    sourceName: 'Howrah Junction',
    destinationCode: 'PNBE',
    destinationName: 'Patna Junction',
    departureTime: '19:35',
    arrivalTime: '09:40',
    duration: '14h 05m',
    distanceKm: 532,
    totalStops: 5,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    isFeatured: false,
    zone: 'ER',
    averageSpeedKmh: 38,
    maxSpeedKmh: 75,
    coachComposition: ['SLR', 'GEN', 'GEN', 'GEN', 'GEN', 'GEN', 'GEN', 'SLR'],
    pantryAvailable: false,
    cateringNote: 'No pantry car attached',
    dataSource: 'DEMO',
    route: [
      makeStop(1, 'HWH', 'Source', '19:35', 0, 0, 1, 'PF 14 (TBD)'),
      makeStop(2, 'BHP', '22:45', '22:50', 5, 146, 1, 'PF 1 (TBD)'),
      makeStop(3, 'ASN', '01:25', '01:35', 10, 260, 2, 'PF 2 (TBD)'),
      makeStop(4, 'GAYA', '06:20', '06:30', 10, 442, 2, 'PF 4 (TBD)'),
      makeStop(5, 'PNBE', '09:40', 'Destination', 0, 532, 2, 'PF 5 (TBD)'),
    ],
  },
];

function computeBearing(
  from: { lng: number; lat: number },
  to: { lng: number; lat: number }
): number {
  const dLng = to.lng - from.lng;
  const dLat = to.lat - from.lat;
  const angleRad = Math.atan2(dLng, dLat);
  return ((angleRad * 180) / Math.PI + 360) % 360;
}

const DEMO_STATUS_SEEDS: Record<
  string,
  {
    stopIndex: number;
    segmentFraction: number;
    delayMinutes: number;
    speedKmh: number;
  }
> = {
  '22436': { stopIndex: 1, segmentFraction: 0.42, delayMinutes: 0, speedKmh: 128 },
  '22301': { stopIndex: 1, segmentFraction: 0.65, delayMinutes: 4, speedKmh: 112 },
  '20901': { stopIndex: 1, segmentFraction: 0.55, delayMinutes: 0, speedKmh: 124 },
  '20607': { stopIndex: 0, segmentFraction: 0.48, delayMinutes: 0, speedKmh: 118 },
  '12301': { stopIndex: 4, segmentFraction: 0.38, delayMinutes: 18, speedKmh: 108 },
  '12951': { stopIndex: 2, segmentFraction: 0.62, delayMinutes: 0, speedKmh: 120 },
  '12841': { stopIndex: 2, segmentFraction: 0.5, delayMinutes: 42, speedKmh: 92 },
  '12627': { stopIndex: 2, segmentFraction: 0.45, delayMinutes: 12, speedKmh: 96 },
  '12261': { stopIndex: 1, segmentFraction: 0.52, delayMinutes: 8, speedKmh: 104 },
  '12002': { stopIndex: 2, segmentFraction: 0.3, delayMinutes: 0, speedKmh: 132 },
  '53041': { stopIndex: 1, segmentFraction: 0.72, delayMinutes: 25, speedKmh: 54 },
};

export function buildDemoLiveStatus(train: TrainDetails): LiveTrainStatus {
  const seed = DEMO_STATUS_SEEDS[train.number] ?? {
    stopIndex: 0,
    segmentFraction: 0.35,
    delayMinutes: 0,
    speedKmh: 85,
  };
  const safePrevIdx = Math.min(seed.stopIndex, Math.max(0, train.route.length - 2));
  const prevStop = train.route[safePrevIdx];
  const nextStop = train.route[Math.min(safePrevIdx + 1, train.route.length - 1)];

  const lng =
    prevStop.coordinates.lng +
    (nextStop.coordinates.lng - prevStop.coordinates.lng) * seed.segmentFraction;
  const lat =
    prevStop.coordinates.lat +
    (nextStop.coordinates.lat - prevStop.coordinates.lat) * seed.segmentFraction;

  const travelled = Math.round(
    prevStop.distanceKm +
      (nextStop.distanceKm - prevStop.distanceKm) * seed.segmentFraction
  );
  const remaining = Math.max(0, train.distanceKm - travelled);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((travelled / Math.max(1, train.distanceKm)) * 100))
  );

  const etaFormatted = addMinutesToTime(nextStop.scheduledArrival, seed.delayMinutes);

  return {
    trainNumber: train.number,
    trainName: train.name,
    category: train.category,
    modelType: train.modelType,
    sourceCode: train.sourceCode,
    sourceName: train.sourceName,
    destinationCode: train.destinationCode,
    destinationName: train.destinationName,
    currentStationCode: prevStop.stationCode,
    currentStationName: prevStop.stationName,
    previousStationCode: prevStop.stationCode,
    previousStationName: prevStop.stationName,
    nextStationCode: nextStop.stationCode,
    nextStationName: nextStop.stationName,
    delayMinutes: seed.delayMinutes,
    statusCode: seed.delayMinutes > 10 ? 'DELAYED' : 'ON_TIME',
    positionConfidence: 'SIMULATED',
    scheduledArrivalNext: nextStop.scheduledArrival,
    estimatedArrivalNext: etaFormatted,
    distanceTravelledKm: travelled,
    remainingDistanceKm: remaining,
    totalDistanceKm: train.distanceKm,
    progressPercent,
    currentCoordinates: { lng, lat },
    currentSpeedKmh: seed.speedKmh,
    bearingDegrees: computeBearing(prevStop.coordinates, nextStop.coordinates),
    lastUpdated: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    dataSource: 'DEMO',
    route: train.route,
  };
}

function addMinutesToTime(timeStr: string, delayMinutes: number): string {
  if (!timeStr.includes(':')) return timeStr;
  const [hStr, mStr] = timeStr.split(':');
  const total = (Number(hStr) * 60 + Number(mStr) + delayMinutes) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function buildDemoStationBoard(stationCode: string): StationBoardEntry[] {
  const entries: StationBoardEntry[] = [];
  for (const train of DEMO_TRAINS) {
    const stop = train.route.find((s) => s.stationCode === stationCode);
    if (!stop) continue;
    const status = buildDemoLiveStatus(train);
    const direction =
      stop.stopNumber === 1
        ? 'DEPARTING'
        : stop.stopNumber === train.route.length
        ? 'ARRIVING'
        : 'THROUGH';
    entries.push({
      trainNumber: train.number,
      trainName: train.name,
      category: train.category,
      originCode: train.sourceCode,
      originName: train.sourceName,
      destinationCode: train.destinationCode,
      destinationName: train.destinationName,
      scheduledArrival: stop.scheduledArrival,
      expectedArrival:
        stop.scheduledArrival === 'Source'
          ? 'Source'
          : addMinutesToTime(stop.scheduledArrival, status.delayMinutes),
      scheduledDeparture: stop.scheduledDeparture,
      expectedDeparture:
        stop.scheduledDeparture === 'Destination'
          ? 'Destination'
          : addMinutesToTime(stop.scheduledDeparture, status.delayMinutes),
      delayMinutes: status.delayMinutes,
      platformPlaceholder: stop.platformPlaceholder,
      statusCode: status.statusCode,
      direction,
      dataSource: 'DEMO',
    });
  }
  return entries;
}
