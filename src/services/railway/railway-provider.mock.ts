import { DEMO_STATIONS, STATION_BY_CODE } from '@/src/data/demo/stations';
import {
  buildDemoLiveStatus,
  buildDemoStationBoard,
  DEMO_TRAINS,
} from '@/src/data/demo/trains';
import { getDemoPNRStatus } from '@/src/data/demo/pnr';
import type { RailwayProviderInterface } from './railway-provider.interface';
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

function toSummary(train: TrainDetails): TrainSummary {
  return {
    number: train.number,
    name: train.name,
    category: train.category,
    trainType: train.trainType,
    modelType: train.modelType,
    sourceCode: train.sourceCode,
    sourceName: train.sourceName,
    destinationCode: train.destinationCode,
    destinationName: train.destinationName,
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    duration: train.duration,
    distanceKm: train.distanceKm,
    totalStops: train.route.length,
    runningDays: train.runningDays,
    isFeatured: train.isFeatured,
    dataSource: 'DEMO',
  };
}

function estimateSegmentDuration(from: TrainRouteStop, to: TrainRouteStop): string {
  const parse = (t: string): number | null => {
    if (!t.includes(':')) return null;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const dep = parse(from.scheduledDeparture);
  const arr = parse(to.scheduledArrival);
  if (dep === null || arr === null) return 'N/A';
  const dayDiff = Math.max(0, to.day - from.day);
  let mins = arr - dep + dayDiff * 24 * 60;
  if (mins < 0) mins += 24 * 60;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export class MockRailwayProvider implements RailwayProviderInterface {
  readonly providerName = 'IND Demo Data Provider';
  readonly isMock = true;

  async searchTrains(
    query: string,
    category: TrainCategory | 'All' = 'All'
  ): Promise<TrainSummary[]> {
    const q = query.trim().toLowerCase();
    return DEMO_TRAINS.filter((train) => {
      const catMatch = category === 'All' || train.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        train.number.toLowerCase().includes(q) ||
        train.name.toLowerCase().includes(q) ||
        train.sourceCode.toLowerCase().includes(q) ||
        train.destinationCode.toLowerCase().includes(q) ||
        train.sourceName.toLowerCase().includes(q) ||
        train.destinationName.toLowerCase().includes(q) ||
        train.category.toLowerCase().includes(q)
      );
    }).map(toSummary);
  }

  async getFeaturedTrains(): Promise<TrainSummary[]> {
    return DEMO_TRAINS.filter((t) => t.isFeatured).map(toSummary);
  }

  async getTrainDetails(trainNumber: string): Promise<TrainDetails | null> {
    return DEMO_TRAINS.find((t) => t.number === trainNumber.trim()) ?? null;
  }

  async getTrainRoute(trainNumber: string): Promise<TrainRouteStop[]> {
    const train = await this.getTrainDetails(trainNumber);
    return train ? train.route : [];
  }

  async getLiveTrainStatus(trainNumber: string): Promise<LiveTrainStatus | null> {
    const train = await this.getTrainDetails(trainNumber);
    if (!train) return null;
    return buildDemoLiveStatus(train);
  }

  async getAllLiveStatuses(): Promise<LiveTrainStatus[]> {
    return DEMO_TRAINS.map((train) => buildDemoLiveStatus(train));
  }

  async searchStations(query: string): Promise<Station[]> {
    const q = query.trim().toLowerCase();
    if (!q) return DEMO_STATIONS;
    return DEMO_STATIONS.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.state.toLowerCase().includes(q)
    );
  }

  async getStationBoard(stationCode: string): Promise<StationBoardResponse | null> {
    const normalized = stationCode.trim().toUpperCase();
    const station = STATION_BY_CODE.get(normalized);
    if (!station) return null;
    return {
      station,
      entries: buildDemoStationBoard(normalized),
      lastUpdated: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      dataSource: 'DEMO',
    };
  }

  async getTrainsBetweenStations(
    fromCode: string,
    toCode: string
  ): Promise<BetweenStationsResult[]> {
    const f = fromCode.trim().toUpperCase();
    const t = toCode.trim().toUpperCase();
    if (!f || !t || f === t) return [];

    const results: BetweenStationsResult[] = [];
    for (const train of DEMO_TRAINS) {
      const fromIdx = train.route.findIndex((s) => s.stationCode === f);
      const toIdx = train.route.findIndex((s) => s.stationCode === t);
      if (fromIdx >= 0 && toIdx > fromIdx) {
        const fromStop = train.route[fromIdx];
        const toStop = train.route[toIdx];
        results.push({
          train: toSummary(train),
          fromStop,
          toStop,
          segmentDuration: estimateSegmentDuration(fromStop, toStop),
          segmentDistanceKm: Math.max(0, toStop.distanceKm - fromStop.distanceKm),
          dataSource: 'DEMO',
        });
      }
    }
    return results;
  }

  async getPNRStatus(pnr: string): Promise<PNRStatus> {
    return getDemoPNRStatus(pnr.trim());
  }
}

export const mockRailwayProvider = new MockRailwayProvider();
